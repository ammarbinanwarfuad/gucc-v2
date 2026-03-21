"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

interface CertificateQRProps {
    url: string;
}

export function CertificateQR({ url }: CertificateQRProps) {
    const [svg, setSvg] = useState<string>("");

    useEffect(() => {
        if (!url) return;
        QRCode.toString(url, {
            type: "svg",
            width: 160,
            margin: 1,
            color: { dark: "#000000", light: "#ffffff" },
        })
            .then((svgStr) => {
                // Make SVG fill its container and strip the white background path
                const responsive = svgStr
                    .replace(/width="\d+" height="\d+"/, 'width="100%" height="100%"')
                    .replace(/<path fill="#ffffff" d="M0 0h[^"]+H0z"\/>/, "");
                setSvg(responsive);
            })
            .catch(() => {});
    }, [url]);

    if (!svg) return null;

    return (
        <div
            style={{ width: "100%", height: "100%" }}
            dangerouslySetInnerHTML={{ __html: svg }}
        />
    );
}
