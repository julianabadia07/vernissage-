package com.galeria.service;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.EncodeHintType;
import com.google.zxing.WriterException;
import com.google.zxing.client.j2se.MatrixToImageConfig;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import com.google.zxing.qrcode.decoder.ErrorCorrectionLevel;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.HashMap;
import java.util.Map;

@Service
@Slf4j
public class QrCodeService {

    @Value("${app.qr.base-url}")
    private String baseUrl;

    @Value("${app.qr.size:300}")
    private int qrSize;

    // Dark purple color for QR (matches our brand)
    private static final int QR_COLOR = 0xFF1a0533;
    private static final int BG_COLOR = 0xFFFFFFFF;

    public byte[] generateQrCode(Long photoId) throws WriterException, IOException {
        String url = buildPhotoUrl(photoId);
        return generateQrBytes(url);
    }

    public String buildPhotoUrl(Long photoId) {
        return baseUrl + "/foto/" + photoId;
    }

    private byte[] generateQrBytes(String content) throws WriterException, IOException {
        Map<EncodeHintType, Object> hints = new HashMap<>();
        hints.put(EncodeHintType.ERROR_CORRECTION, ErrorCorrectionLevel.H);
        hints.put(EncodeHintType.MARGIN, 2);
        hints.put(EncodeHintType.CHARACTER_SET, "UTF-8");

        QRCodeWriter writer = new QRCodeWriter();
        BitMatrix bitMatrix = writer.encode(content, BarcodeFormat.QR_CODE, qrSize, qrSize, hints);

        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        MatrixToImageConfig config = new MatrixToImageConfig(QR_COLOR, BG_COLOR);
        MatrixToImageWriter.writeToStream(bitMatrix, "PNG", outputStream, config);

        return outputStream.toByteArray();
    }
}
