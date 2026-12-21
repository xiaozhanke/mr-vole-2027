import Foundation
import CoreGraphics
import ImageIO
import UniformTypeIdentifiers

func processImage(inputPath: String, outputPngPath: String) throws {
    let inputUrl = URL(fileURLWithPath: inputPath)
    guard let src = CGImageSourceCreateWithURL(inputUrl as CFURL, nil),
          let cgImage = CGImageSourceCreateImageAtIndex(src, 0, nil) else {
        throw NSError(domain: "RemoveBg", code: 1, userInfo: [NSLocalizedDescriptionKey: "Failed to load \(inputPath)"])
    }

    let width = cgImage.width
    let height = cgImage.height
    let bytesPerPixel = 4
    let bytesPerRow = width * bytesPerPixel
    var pixels = [UInt8](repeating: 0, count: height * bytesPerRow)

    let colorSpace = CGColorSpaceCreateDeviceRGB()
    let bitmapInfo = CGImageAlphaInfo.premultipliedLast.rawValue
    guard let ctx = CGContext(
        data: &pixels,
        width: width,
        height: height,
        bitsPerComponent: 8,
        bytesPerRow: bytesPerRow,
        space: colorSpace,
        bitmapInfo: bitmapInfo
    ) else {
        throw NSError(domain: "RemoveBg", code: 2, userInfo: [NSLocalizedDescriptionKey: "Failed to create CGContext"])
    }

    ctx.draw(cgImage, in: CGRect(x: 0, y: 0, width: width, height: height))

    let total = width * height
    var visited = [UInt8](repeating: 0, count: total)
    var isBg = [UInt8](repeating: 0, count: total)
    var queue = [Int](repeating: 0, count: total)
    var head = 0
    var tail = 0

    func isNearWhite(_ idx: Int, strict: Bool) -> Bool {
        let o = idx * 4
        let r = Int(pixels[o])
        let g = Int(pixels[o + 1])
        let b = Int(pixels[o + 2])
        let maxV = max(r, max(g, b))
        let minV = min(r, min(g, b))
        let spread = maxV - minV
        if strict {
            return minV >= 244 && spread <= 12
        } else {
            return minV >= 235 && spread <= 18
        }
    }

    func enqueue(_ x: Int, _ y: Int) {
        let idx = y * width + x
        if visited[idx] != 0 { return }
        if !isNearWhite(idx, strict: true) { return }
        visited[idx] = 1
        isBg[idx] = 1
        queue[tail] = idx
        tail += 1
    }

    for x in 0..<width {
        enqueue(x, 0)
        enqueue(x, height - 1)
    }
    for y in 0..<height {
        enqueue(0, y)
        enqueue(width - 1, y)
    }

    while head < tail {
        let idx = queue[head]
        head += 1
        let x = idx % width
        let y = idx / width

        if x > 0 {
            let n = idx - 1
            if visited[n] == 0 && isNearWhite(n, strict: false) {
                visited[n] = 1; isBg[n] = 1; queue[tail] = n; tail += 1
            }
        }
        if x + 1 < width {
            let n = idx + 1
            if visited[n] == 0 && isNearWhite(n, strict: false) {
                visited[n] = 1; isBg[n] = 1; queue[tail] = n; tail += 1
            }
        }
        if y > 0 {
            let n = idx - width
            if visited[n] == 0 && isNearWhite(n, strict: false) {
                visited[n] = 1; isBg[n] = 1; queue[tail] = n; tail += 1
            }
        }
        if y + 1 < height {
            let n = idx + width
            if visited[n] == 0 && isNearWhite(n, strict: false) {
                visited[n] = 1; isBg[n] = 1; queue[tail] = n; tail += 1
            }
        }
    }

    // Clear background pixels
    for i in 0..<total {
        if isBg[i] != 0 {
            let o = i * 4
            pixels[o] = 0
            pixels[o + 1] = 0
            pixels[o + 2] = 0
            pixels[o + 3] = 0
        }
    }

    // Soft fringe feathering for 1px boundary pixels
    for y in 1..<(height - 1) {
        for x in 1..<(width - 1) {
            let idx = y * width + x
            if isBg[idx] != 0 { continue }
            var bgCount = 0
            if isBg[idx - 1] != 0 { bgCount += 1 }
            if isBg[idx + 1] != 0 { bgCount += 1 }
            if isBg[idx - width] != 0 { bgCount += 1 }
            if isBg[idx + width] != 0 { bgCount += 1 }
            if bgCount > 0 {
                let o = idx * 4
                let r = Double(pixels[o])
                let g = Double(pixels[o + 1])
                let b = Double(pixels[o + 2])
                let lum = 0.299 * r + 0.587 * g + 0.114 * b
                let spread = max(r, max(g, b)) - min(r, min(g, b))
                let alphaFactor: Double
                if lum > 222 && spread < 24 {
                    alphaFactor = max(0.0, min(1.0, (242.0 - lum) / 22.0))
                } else {
                    alphaFactor = 1.0 - Double(bgCount) * 0.1
                }
                pixels[o] = UInt8(max(0, min(255, Int(r * alphaFactor))))
                pixels[o + 1] = UInt8(max(0, min(255, Int(g * alphaFactor))))
                pixels[o + 2] = UInt8(max(0, min(255, Int(b * alphaFactor))))
                pixels[o + 3] = UInt8(max(0, min(255, Int(255.0 * alphaFactor))))
            }
        }
    }

    // Compute opaque bounding box AND sunglasses optical anchor box
    var minX = width
    var maxX = 0
    var minY = height
    var maxY = 0

    var sgMinX = width
    var sgMaxX = 0
    var sgMinY = height
    var sgMaxY = 0

    let sgSearchMinY = Int(Double(height) * 0.24)
    let sgSearchMaxY = Int(Double(height) * 0.48)
    let sgSearchMinX = Int(Double(width) * 0.24)
    let sgSearchMaxX = Int(Double(width) * 0.76)

    for y in 0..<height {
        for x in 0..<width {
            let o = (y * width + x) * 4
            let a = pixels[o + 3]
            if a > 12 {
                if x < minX { minX = x }
                if x > maxX { maxX = x }
                if y < minY { minY = y }
                if y > maxY { maxY = y }

                if a > 200 &&
                    y >= sgSearchMinY && y <= sgSearchMaxY &&
                    x >= sgSearchMinX && x <= sgSearchMaxX {
                    let r = Int(pixels[o])
                    let g = Int(pixels[o + 1])
                    let b = Int(pixels[o + 2])
                    if r < 22 && g < 22 && b < 22 && abs(r - b) <= 6 {
                        if x < sgMinX { sgMinX = x }
                        if x > sgMaxX { sgMaxX = x }
                        if y < sgMinY { sgMinY = y }
                        if y > sgMaxY { sgMaxY = y }
                    }
                }
            }
        }
    }

    guard let maskedFull = ctx.makeImage(),
          maxX > minX, maxY > minY else {
        throw NSError(domain: "RemoveBg", code: 3, userInfo: [NSLocalizedDescriptionKey: "Empty foreground"])
    }

    let cropRect = CGRect(x: minX, y: minY, width: maxX - minX + 1, height: maxY - minY + 1)
    guard let cropped = maskedFull.cropping(to: cropRect) else {
        throw NSError(domain: "RemoveBg", code: 4, userInfo: [NSLocalizedDescriptionKey: "Crop failed"])
    }

    // Optical registration: lock all 4 sprites by their identical black sunglasses
    // onto the exact same center (440, 354) and consistent scale in an 880x880 canvas.
    let outSize = 880.0
    let margin = 28.0
    let targetCx = outSize / 2.0
    let targetCy = 354.0
    let targetGlassesW = 300.0

    let cw = Double(cropped.width)
    let ch = Double(cropped.height)

    let hasGlasses = sgMaxX > sgMinX && sgMaxY > sgMinY
    let localSgCx = hasGlasses ? (Double(sgMinX + sgMaxX) / 2.0 - Double(minX)) : cw / 2.0
    let localSgCy = hasGlasses ? (Double(sgMinY + sgMaxY) / 2.0 - Double(minY)) : ch * 0.40
    let localSgW = hasGlasses ? Double(sgMaxX - sgMinX) : cw * 0.42

    var scale = targetGlassesW / localSgW

    // Ensure full sprite (including wizard hat, cloud, and right tail) stays inside margin
    let leftDist = max(1.0, localSgCx)
    let rightDist = max(1.0, cw - localSgCx)
    let topDist = max(1.0, localSgCy)
    let bottomDist = max(1.0, ch - localSgCy)

    let maxScaleLeft = (targetCx - margin) / leftDist
    let maxScaleRight = (outSize - margin - targetCx) / rightDist
    let maxScaleTop = (targetCy - margin) / topDist
    let maxScaleBottom = (outSize - margin - targetCy) / bottomDist
    scale = min(scale, maxScaleLeft, maxScaleRight, maxScaleTop, maxScaleBottom)

    let drawW = cw * scale
    let drawH = ch * scale
    let drawX = targetCx - localSgCx * scale
    // CoreGraphics y-axis is bottom-up, whereas top-down pixel y is targetCy
    let topY = targetCy - localSgCy * scale
    let cgDrawY = outSize - topY - drawH

    var outPixels = [UInt8](repeating: 0, count: Int(outSize) * Int(outSize) * 4)
    guard let outCtx = CGContext(
        data: &outPixels,
        width: Int(outSize),
        height: Int(outSize),
        bitsPerComponent: 8,
        bytesPerRow: Int(outSize) * 4,
        space: colorSpace,
        bitmapInfo: bitmapInfo
    ) else {
        throw NSError(domain: "RemoveBg", code: 5, userInfo: [NSLocalizedDescriptionKey: "Output context failed"])
    }
    outCtx.interpolationQuality = .high
    outCtx.draw(cropped, in: CGRect(x: drawX, y: cgDrawY, width: drawW, height: drawH))

    guard let outImage = outCtx.makeImage() else {
        throw NSError(domain: "RemoveBg", code: 6, userInfo: [NSLocalizedDescriptionKey: "Failed to create output CGImage"])
    }

    let outUrl = URL(fileURLWithPath: outputPngPath)
    guard let dst = CGImageDestinationCreateWithURL(outUrl as CFURL, UTType.png.identifier as CFString, 1, nil) else {
        throw NSError(domain: "RemoveBg", code: 7, userInfo: [NSLocalizedDescriptionKey: "Failed to create PNG destination"])
    }
    CGImageDestinationAddImage(dst, outImage, nil)
    if !CGImageDestinationFinalize(dst) {
        throw NSError(domain: "RemoveBg", code: 8, userInfo: [NSLocalizedDescriptionKey: "Failed to write PNG"])
    }
    print(String(format: "OK: %@ | sgW=%.0f->%.0f scale=%.3f drawRect=(%.1f, %.1f, %.1f, %.1f)",
                 outputPngPath, localSgW, localSgW * scale, scale, drawX, topY, drawW, drawH))
}

let args = CommandLine.arguments
guard args.count == 3 else {
    fputs("Usage: swift remove-bg.swift <input.jpg> <output.png>\n", stderr)
    exit(1)
}

do {
    try processImage(inputPath: args[1], outputPngPath: args[2])
} catch {
    fputs("Error: \(error)\n", stderr)
    exit(1)
}
