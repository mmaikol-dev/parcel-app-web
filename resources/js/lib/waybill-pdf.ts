import type { ParcelDetail } from '@/lib/parcels';
import { formatDate, formatNumber } from '@/lib/parcels';

type WaybillData = Pick<
    ParcelDetail,
    | 'trackingNumber'
    | 'statusLabel'
    | 'serviceLabel'
    | 'senderName'
    | 'senderAddress'
    | 'senderCity'
    | 'senderPostalCode'
    | 'senderPhone'
    | 'recipientName'
    | 'recipientAddress'
    | 'recipientCity'
    | 'recipientPostalCode'
    | 'recipientPhone'
    | 'weightKg'
    | 'routeCode'
    | 'estimatedDeliveryAt'
    | 'createdAt'
    | 'notes'
>;

const pageWidth = 420;
const pagePadding = 24;
const darkInk = '0.078 0.106 0.137';
const mutedInk = '0.43 0.46 0.49';
const dividerInk = '0.86 0.87 0.88';

function pdfText(value: string): string {
    const ascii = value
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[\u2010-\u2015\u2212]/g, '-')
        .replace(/[^\x20-\x7e]/g, '?');

    return ascii
        .replaceAll('\\', '\\\\')
        .replaceAll('(', '\\(')
        .replaceAll(')', '\\)');
}

function wrapLines(
    value: string | null | undefined,
    maxCharacters: number,
): string[] {
    const words = (value ?? '').split(/\s+/).filter(Boolean);
    const lines: string[] = [];
    let currentLine = '';

    for (const word of words) {
        const candidate = currentLine === '' ? word : `${currentLine} ${word}`;

        if (candidate.length > maxCharacters && currentLine !== '') {
            lines.push(currentLine);
            currentLine = word;
        } else {
            currentLine = candidate;
        }
    }

    if (currentLine !== '') {
        lines.push(currentLine);
    }

    return lines;
}

function createWaybillPdf(data: WaybillData): Blob {
    const senderLines = [
        ...wrapLines(data.senderAddress, 29),
        `${data.senderCity} ${data.senderPostalCode ?? ''}`.trim(),
        data.senderPhone,
    ].filter(Boolean);
    const recipientLines = [
        ...wrapLines(data.recipientAddress, 29),
        `${data.recipientCity} ${data.recipientPostalCode ?? ''}`.trim(),
        data.recipientPhone,
    ].filter(Boolean);
    const addressRowCount = Math.max(
        senderLines.length,
        recipientLines.length,
        1,
    );
    const notesLines = wrapLines(data.notes, 54);
    const detailTop = 232 + addressRowCount * 14;
    const notesTop = detailTop + 82;
    const footerTop =
        notesLines.length > 0
            ? notesTop + 28 + notesLines.length * 13
            : notesTop;
    const pageHeight = footerTop + 42;
    const commands: string[] = [];

    function text(
        value: string,
        x: number,
        top: number,
        size = 10,
        bold = false,
        color = '0 0 0',
    ): void {
        const y = pageHeight - top - size;
        commands.push(
            `${color} rg BT /${bold ? 'F2' : 'F1'} ${size} Tf ${x} ${y} Td (${pdfText(value)}) Tj ET`,
        );
    }

    function rectangle(
        x: number,
        top: number,
        width: number,
        height: number,
        fill: string,
    ): void {
        const y = pageHeight - top - height;
        commands.push(`${fill} rg ${x} ${y} ${width} ${height} re f`);
    }

    function horizontalRule(top: number, dashed = false): void {
        const y = pageHeight - top;
        commands.push(
            `${dividerInk} RG ${dashed ? '[3 3] 0 d' : '[] 0 d'} ${pagePadding} ${y} m ${pageWidth - pagePadding} ${y} l S [] 0 d`,
        );
    }

    function verticalRule(x: number, top: number, height: number): void {
        const y = pageHeight - top - height;
        commands.push(
            `${dividerInk} RG [3 3] 0 d ${x} ${y} m ${x} ${y + height} l S [] 0 d`,
        );
    }

    function barcode(top: number): void {
        const value = data.trackingNumber
            .replace(/[^A-Z0-9]/gi, '')
            .toUpperCase();
        let x = pagePadding;
        const baseline = pageHeight - top - 34;
        const rightEdge = pageWidth - pagePadding;

        for (const character of value) {
            const bits = character.charCodeAt(0).toString(2).padStart(7, '0');

            for (const bit of bits) {
                const barWidth = bit === '1' ? 2 : 1;

                if (x + barWidth > rightEdge) {
                    return;
                }

                if (bit === '1') {
                    commands.push(
                        `0.08 0.1 0.12 rg ${x} ${baseline} ${barWidth} 34 re f`,
                    );
                }

                x += barWidth + 1;
            }
            x += 1;
        }
    }

    rectangle(0, 0, pageWidth, 76, darkInk);
    text('MERIDIAN', pagePadding, 17, 16, true, '1 1 1');
    text('DISPATCH', 104, 17, 16, true, '0.784 0.945 0.412');
    text(
        `Waybill - ${data.serviceLabel}`,
        pagePadding,
        45,
        9,
        true,
        '0.76 0.78 0.8',
    );
    rectangle(pageWidth - 120, 18, 96, 24, '0.17 0.2 0.23');
    text(data.statusLabel.toUpperCase(), pageWidth - 112, 26, 8, true, '1 1 1');

    text('TRACKING NUMBER', pagePadding, 94, 8, true, mutedInk);
    text(data.trackingNumber, pagePadding, 108, 26, true, darkInk);
    barcode(146);
    text(
        data.trackingNumber.replace(/[^A-Z0-9]/gi, '').toUpperCase(),
        125,
        184,
        8,
        false,
        mutedInk,
    );

    horizontalRule(208, true);
    text('FROM', pagePadding, 222, 8, true, mutedInk);
    text('DELIVER TO', 218, 222, 8, true, mutedInk);
    text(data.senderName, pagePadding, 240, 11, true, darkInk);
    text(data.recipientName, 218, 240, 11, true, darkInk);
    verticalRule(205, 222, 30 + addressRowCount * 14);

    senderLines.forEach((line, index) => {
        text(line, pagePadding, 258 + index * 14, 8, false, mutedInk);
    });
    recipientLines.forEach((line, index) => {
        text(line, 218, 258 + index * 14, 8, false, mutedInk);
    });

    const detailsRuleTop = 270 + addressRowCount * 14;
    horizontalRule(detailsRuleTop, true);
    text('WEIGHT', pagePadding, detailsRuleTop + 14, 8, true, mutedInk);
    text('ROUTE', 151, detailsRuleTop + 14, 8, true, mutedInk);
    text('ETA', 280, detailsRuleTop + 14, 8, true, mutedInk);
    text(
        data.weightKg
            ? `${formatNumber(data.weightKg, 2)} kg`
            : 'Not specified',
        pagePadding,
        detailsRuleTop + 31,
        10,
        true,
        darkInk,
    );
    text(
        data.routeCode ?? 'Unassigned',
        151,
        detailsRuleTop + 31,
        10,
        true,
        darkInk,
    );
    text(
        formatDate(data.estimatedDeliveryAt),
        280,
        detailsRuleTop + 31,
        10,
        true,
        darkInk,
    );

    const notesRuleTop = detailsRuleTop + 62;
    horizontalRule(notesRuleTop, true);

    if (notesLines.length > 0) {
        text('HANDLING', pagePadding, notesRuleTop + 14, 8, true, mutedInk);
        notesLines.forEach((line, index) => {
            text(
                line,
                pagePadding,
                notesRuleTop + 30 + index * 13,
                9,
                false,
                darkInk,
            );
        });
    } else {
        text(
            'TRACK AT /TRACK',
            pagePadding,
            notesRuleTop + 19,
            8,
            true,
            mutedInk,
        );
    }

    horizontalRule(footerTop, false);
    text('MERIDIAN DISPATCH', pagePadding, footerTop + 14, 8, true, mutedInk);
    text(
        `BOOKED ${formatDate(data.createdAt)}`,
        250,
        footerTop + 14,
        8,
        false,
        mutedInk,
    );

    const stream = `${commands.join('\n')}\n`;
    const objects = [
        '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
        '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
        `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n`,
        '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n',
        '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n',
        `6 0 obj\n<< /Length ${new TextEncoder().encode(stream).length} >>\nstream\n${stream}endstream\nendobj\n`,
    ];
    let document = '%PDF-1.4\n';
    const offsets = [0];

    for (const object of objects) {
        offsets.push(new TextEncoder().encode(document).length);
        document += object;
    }

    const crossReferenceOffset = new TextEncoder().encode(document).length;
    document += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    document += offsets
        .slice(1)
        .map((offset) => `${offset.toString().padStart(10, '0')} 00000 n \n`)
        .join('');
    document += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${crossReferenceOffset}\n%%EOF`;

    return new Blob([document], { type: 'application/pdf' });
}

export function downloadWaybill(data: WaybillData): void {
    const url = URL.createObjectURL(createWaybillPdf(data));
    const link = document.createElement('a');
    link.href = url;
    link.download = `waybill-${data.trackingNumber.toLowerCase()}.pdf`;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
