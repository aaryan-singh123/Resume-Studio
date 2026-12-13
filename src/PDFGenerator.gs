/**
 * PDFGenerator.gs
 * Exact Reference PDF Template Engine + Soft Copy & Hard Copy PDF Generator + Resume History.
 *
 * Reproduces the supplied reference template (AKS_IT.pdf for Soft Copy layout/typography/colors/dividers,
 * and AKS_IT_With Link.pdf full-URL presentation for Hard Copy mode while keeping identical layout,
 * typography, and spacing per Section 20).
 *
 * Font transparency note (Section 19):
 * AKS_IT.pdf uses Times New Roman and Microsoft Calibri. Because Microsoft Calibri is proprietary and
 * unavailable natively in standalone PDF Base14 or Google Apps Script without external font embedding,
 * the Vector PDF engine uses Times-Roman (Times New Roman) + Helvetica (closest Base14 sans-serif),
 * and the optional Google Docs engine uses Times New Roman + Carlito (Calibri metric-compatible font).
 */

var PDF_COLORS = {
  NAME_DARK: [0.102, 0.102, 0.102],     // #1A1A1A
  TEXT_DARK: [0.102, 0.102, 0.102],     // #1A1A1A
  ACCENT_BLUE: [0.122, 0.435, 0.698],   // #1F6FB2
  MUTED_GRAY: [0.333, 0.333, 0.333],    // #555555
  LINK_BLUE: [0.020, 0.388, 0.757],     // #0563C1
  RULE_GRAY: [0.800, 0.800, 0.800]      // #CCCCCC
};

/**
 * Standard Adobe Base14 WinAnsi character width tables (in 1/1000 em units)
 * for accurate line wrapping, centering, right alignment, and link bounding boxes.
 */
var PDF_FONT_WIDTHS = (function () {
  var h = {
    ' ':278,'!':278,'"':355,'#':556,'$':556,'%':889,'&':667,"'":191,'(':333,')':333,'*':389,'+':584,',':278,'-':333,'.':278,'/':278,
    '0':556,'1':556,'2':556,'3':556,'4':556,'5':556,'6':556,'7':556,'8':556,'9':556,':':278,';':278,'<':584,'=':584,'>':584,'?':556,'@':1015,
    'A':667,'B':667,'C':722,'D':722,'E':667,'F':611,'G':778,'H':722,'I':278,'J':500,'K':667,'L':556,'M':833,'N':722,'O':778,'P':667,'Q':778,'R':722,'S':667,'T':611,'U':722,'V':667,'W':944,'X':667,'Y':667,'Z':611,
    '[':278,'\\':278,']':278,'^':469,'_':556,'`':333,
    'a':556,'b':556,'c':500,'d':556,'e':556,'f':278,'g':556,'h':556,'i':222,'j':222,'k':500,'l':222,'m':833,'n':556,'o':556,'p':556,'q':556,'r':333,'s':500,'t':278,'u':556,'v':500,'w':722,'x':500,'y':500,'z':500,
    '{':334,'|':260,'}':334,'~':584,'\u2022':350,'\u2013':556,'\u2014':1000,'\u00B7':278,'\u2018':222,'\u2019':222,'\u201C':333,'\u201D':333
  };
  var hb = {
    ' ':278,'!':333,'"':474,'#':556,'$':556,'%':889,'&':722,"'":238,'(':333,')':333,'*':389,'+':584,',':278,'-':333,'.':278,'/':278,
    '0':556,'1':556,'2':556,'3':556,'4':556,'5':556,'6':556,'7':556,'8':556,'9':556,':':333,';':333,'<':584,'=':584,'>':584,'?':611,'@':975,
    'A':722,'B':722,'C':722,'D':722,'E':667,'F':611,'G':778,'H':722,'I':278,'J':556,'K':722,'L':611,'M':833,'N':722,'O':778,'P':667,'Q':778,'R':722,'S':667,'T':611,'U':722,'V':667,'W':944,'X':667,'Y':667,'Z':611,
    '[':333,'\\':278,']':333,'^':584,'_':556,'`':333,
    'a':556,'b':611,'c':556,'d':611,'e':556,'f':333,'g':611,'h':611,'i':278,'j':278,'k':556,'l':278,'m':889,'n':611,'o':611,'p':611,'q':611,'r':389,'s':556,'t':333,'u':611,'v':556,'w':778,'x':556,'y':556,'z':500,
    '{':389,'|':280,'}':389,'~':584,'\u2022':350,'\u2013':556,'\u2014':1000,'\u00B7':278,'\u2018':278,'\u2019':278,'\u201C':500,'\u201D':500
  };
  var tr = {
    ' ':250,'!':333,'"':408,'#':500,'$':500,'%':833,'&':778,"'":180,'(':333,')':333,'*':500,'+':564,',':250,'-':333,'.':250,'/':278,
    '0':500,'1':500,'2':500,'3':500,'4':500,'5':500,'6':500,'7':500,'8':500,'9':500,':':278,';':278,'<':564,'=':564,'>':564,'?':444,'@':921,
    'A':722,'B':667,'C':667,'D':722,'E':611,'F':556,'G':722,'H':722,'I':333,'J':389,'K':722,'L':611,'M':889,'N':722,'O':722,'P':556,'Q':722,'R':667,'S':556,'T':611,'U':722,'V':722,'W':944,'X':722,'Y':722,'Z':611,
    '[':333,'\\':278,']':333,'^':469,'_':500,'`':333,
    'a':444,'b':500,'c':444,'d':500,'e':444,'f':333,'g':500,'h':500,'i':278,'j':278,'k':500,'l':278,'m':778,'n':500,'o':500,'p':500,'q':500,'r':333,'s':389,'t':278,'u':500,'v':500,'w':722,'x':500,'y':500,'z':444,
    '{':480,'|':200,'}':480,'~':541,'\u2022':350,'\u2013':500,'\u2014':1000,'\u00B7':250,'\u2018':333,'\u2019':333,'\u201C':444,'\u201D':444
  };
  var tb = {
    ' ':250,'!':333,'"':555,'#':500,'$':500,'%':1000,'&':833,"'":278,'(':333,')':333,'*':500,'+':570,',':250,'-':333,'.':250,'/':278,
    '0':500,'1':500,'2':500,'3':500,'4':500,'5':500,'6':500,'7':500,'8':500,'9':500,':':333,';':333,'<':570,'=':570,'>':570,'?':500,'@':930,
    'A':722,'B':667,'C':722,'D':722,'E':667,'F':611,'G':778,'H':778,'I':389,'J':500,'K':778,'L':667,'M':944,'N':722,'O':778,'P':611,'Q':778,'R':722,'S':556,'T':667,'U':722,'V':722,'W':1000,'X':722,'Y':722,'Z':667,
    '[':333,'\\':278,']':333,'^':581,'_':500,'`':333,
    'a':500,'b':556,'c':444,'d':556,'e':444,'f':333,'g':500,'h':556,'i':278,'j':333,'k':556,'l':278,'m':833,'n':556,'o':500,'p':556,'q':556,'r':444,'s':389,'t':333,'u':556,'v':500,'w':722,'x':500,'y':500,'z':444,
    '{':394,'|':220,'}':394,'~':520,'\u2022':350,'\u2013':500,'\u2014':1000,'\u00B7':250,'\u2018':333,'\u2019':333,'\u201C':500,'\u201D':500
  };
  return {
    F1: h,   // Helvetica
    F2: hb,  // Helvetica-Bold
    F3: h,   // Helvetica-Oblique
    F4: tr,  // Times-Roman
    F5: tb,  // Times-Bold
    F6: tr   // Times-Italic
  };
})();

function normalizePdfUnicode_(str) {
  return String(str || '')
    .replace(/\u20B9/g, 'Rs. ')
    .replace(/\u2026/g, '...')
    .replace(/[\u00A0\u200B-\u200D\uFEFF]/g, ' ');
}

function measurePdfTextWidth_(text, fontKey, fontSize) {
  var str = normalizePdfUnicode_(text);
  var table = PDF_FONT_WIDTHS[fontKey] || PDF_FONT_WIDTHS.F1;
  var total = 0;
  for (var i = 0; i < str.length; i++) {
    var ch = str.charAt(i);
    total += (table[ch] !== undefined ? table[ch] : 520);
  }
  return (total / 1000) * fontSize;
}

function encodePdfWinAnsiLiteral_(text) {
  var str = normalizePdfUnicode_(text);
  var winAnsiSpecial = {
    0x20AC: '200', // Euro
    0x2018: '221', // Left single quote
    0x2019: '222', // Right single quote
    0x201C: '223', // Left double quote
    0x201D: '224', // Right double quote
    0x2022: '225', // Bullet
    0x2013: '226', // En dash
    0x2014: '227', // Em dash
    0x2122: '231', // TM
    0x00B7: '267', // Middle dot
    0x00A9: '251', // Copyright
    0x00AE: '256', // Registered
    0x00B0: '260', // Degree
    0x00D7: '327'  // Multiply
  };
  var out = [];
  for (var i = 0; i < str.length; i++) {
    var code = str.charCodeAt(i);
    if (code === 0x5C) { out.push('\\\\'); }
    else if (code === 0x28) { out.push('\\('); }
    else if (code === 0x29) { out.push('\\)'); }
    else if (code >= 0x20 && code <= 0x7E) { out.push(str.charAt(i)); }
    else if (winAnsiSpecial[code]) { out.push('\\' + winAnsiSpecial[code]); }
    else if (code >= 0xA0 && code <= 0xFF) { out.push('\\' + code.toString(8)); }
    else { out.push(' '); }
  }
  return '(' + out.join('') + ')';
}

function wrapPdfLines_(text, fontKey, fontSize, maxWidth) {
  var str = normalizePdfUnicode_(text).trim();
  if (!str) return [];
  var paragraphs = str.split(/\r?\n/);
  var lines = [];

  paragraphs.forEach(function (para) {
    var words = para.split(/\s+/).filter(Boolean);
    if (words.length === 0) return;
    var current = words[0];
    for (var i = 1; i < words.length; i++) {
      var candidate = current + ' ' + words[i];
      if (measurePdfTextWidth_(candidate, fontKey, fontSize) <= maxWidth) {
        current = candidate;
      } else {
        // Handle extremely long single token (like a very long URL)
        if (measurePdfTextWidth_(current, fontKey, fontSize) > maxWidth) {
          var broken = breakLongToken_(current, fontKey, fontSize, maxWidth);
          for (var b = 0; b < broken.length - 1; b++) lines.push(broken[b]);
          current = broken[broken.length - 1];
        }
        lines.push(current);
        current = words[i];
      }
    }
    if (measurePdfTextWidth_(current, fontKey, fontSize) > maxWidth) {
      var brokenLast = breakLongToken_(current, fontKey, fontSize, maxWidth);
      brokenLast.forEach(function (seg) { lines.push(seg); });
    } else {
      lines.push(current);
    }
  });

  return lines;
}

function breakLongToken_(token, fontKey, fontSize, maxWidth) {
  var parts = [];
  var cur = '';
  for (var i = 0; i < token.length; i++) {
    var ch = token.charAt(i);
    if (cur && measurePdfTextWidth_(cur + ch, fontKey, fontSize) > maxWidth) {
      parts.push(cur);
      cur = ch;
    } else {
      cur += ch;
    }
  }
  if (cur) parts.push(cur);
  return parts;
}

function wrapInlineSpans_(spans, maxWidth) {
  // Each span: { text, font, size, color, underline?, url? }
  var tokens = [];
  spans.forEach(function (sp) {
    var pieces = String(sp.text || '').split(/(\s+)/);
    pieces.forEach(function (p) {
      if (p !== '') {
        tokens.push({
          text: p,
          font: sp.font,
          size: sp.size,
          color: sp.color,
          underline: !!sp.underline,
          url: sp.url || ''
        });
      }
    });
  });

  var lines = [];
  var currentLine = [];
  var currentW = 0;

  tokens.forEach(function (tok) {
    var w = measurePdfTextWidth_(tok.text, tok.font, tok.size);
    if (currentLine.length > 0 && currentW + w > maxWidth && tok.text.trim() !== '') {
      // Trim trailing whitespace token
      while (currentLine.length > 0 && currentLine[currentLine.length - 1].text.trim() === '') {
        currentLine.pop();
      }
      lines.push(currentLine);
      currentLine = [];
      currentW = 0;
      if (tok.text.trim() === '') return;
    }
    currentLine.push(tok);
    currentW += w;
  });
  if (currentLine.length > 0) {
    lines.push(currentLine);
  }
  return lines;
}

function createPdfCanvas_(paperSize) {
  var isA4 = String(paperSize || '').toLowerCase() === 'a4';
  var width = isA4 ? 595.28 : 612.0;
  var height = isA4 ? 841.89 : 792.0;
  var marginLeft = 35.0;
  var marginRight = 35.0;
  var marginTop = 20.0;
  var marginBottom = 28.0;

  var pages = [];
  var currentPage = null;

  var startNewPage = function () {
    currentPage = { ops: [], links: [] };
    pages.push(currentPage);
    return marginTop;
  };

  var yTop = startNewPage(); // distance from top of page downward (like CSS/PyMuPDF!)
  var toPdfY = function (topY) { return height - topY; };

  var ensureSpace = function (neededHeight) {
    if (yTop + neededHeight > height - marginBottom) {
      yTop = startNewPage();
      return true;
    }
    return false;
  };

  var fmtColor = function (rgb, isStroke) {
    return rgb[0].toFixed(3) + ' ' + rgb[1].toFixed(3) + ' ' + rgb[2].toFixed(3) + (isStroke ? ' RG' : ' rg');
  };

  var drawText = function (text, x, baselineTopY, fontKey, fontSize, colorRgb, opts) {
    if (!text) return 0;
    var w = measurePdfTextWidth_(text, fontKey, fontSize);
    var pdfY = toPdfY(baselineTopY);
    currentPage.ops.push('BT');
    currentPage.ops.push('/' + fontKey + ' ' + fontSize.toFixed(2) + ' Tf');
    currentPage.ops.push(fmtColor(colorRgb || PDF_COLORS.TEXT_DARK, false));
    currentPage.ops.push('1 0 0 1 ' + x.toFixed(2) + ' ' + pdfY.toFixed(2) + ' Tm');
    currentPage.ops.push(encodePdfWinAnsiLiteral_(text) + ' Tj');
    currentPage.ops.push('ET');

    if (opts && opts.underline) {
      var uy = toPdfY(baselineTopY + 1.5);
      currentPage.ops.push(fmtColor(colorRgb || PDF_COLORS.LINK_BLUE, false));
      currentPage.ops.push(x.toFixed(2) + ' ' + (uy - 0.5).toFixed(2) + ' ' + w.toFixed(2) + ' 0.50 re f');
    }
    if (opts && opts.url) {
      currentPage.links.push({
        rect: [x - 1, toPdfY(baselineTopY + 3.0), x + w + 1, toPdfY(baselineTopY - fontSize - 1.0)],
        uri: String(opts.url)
      });
    }
    return w;
  };

  var drawRect = function (x, topY, w, h, fillRgb) {
    var pdfBottomY = toPdfY(topY + h);
    currentPage.ops.push(fmtColor(fillRgb || PDF_COLORS.RULE_GRAY, false));
    currentPage.ops.push(x.toFixed(2) + ' ' + pdfBottomY.toFixed(2) + ' ' + w.toFixed(2) + ' ' + h.toFixed(2) + ' re f');
  };

  return {
    width: width,
    height: height,
    marginLeft: marginLeft,
    marginRight: marginRight,
    contentWidth: width - marginLeft - marginRight,
    getY: function () { return yTop; },
    setY: function (v) { yTop = v; },
    addY: function (d) { yTop += d; },
    ensureSpace: ensureSpace,
    drawText: drawText,
    drawRect: drawRect,
    getPages: function () { return pages; }
  };
}

function serializePdfDocument_(canvas, metadata) {
  var pages = canvas.getPages();
  var objects = []; // 1-indexed via array push + offset tracking

  var addObj = function (body) {
    objects.push(body);
    return objects.length;
  };

  // Reserve obj 1 (Catalog) and obj 2 (Pages)
  addObj('');
  addObj('');

  // Font objects 3..8
  var fontIds = {};
  var fontDefs = [
    ['F1', 'Helvetica'],
    ['F2', 'Helvetica-Bold'],
    ['F3', 'Helvetica-Oblique'],
    ['F4', 'Times-Roman'],
    ['F5', 'Times-Bold'],
    ['F6', 'Times-Italic']
  ];
  fontDefs.forEach(function (fd) {
    fontIds[fd[0]] = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /' + fd[1] + ' /Encoding /WinAnsiEncoding >>');
  });

  var fontDictStr = '<< ' + Object.keys(fontIds).map(function (k) {
    return '/' + k + ' ' + fontIds[k] + ' 0 R';
  }).join(' ') + ' >>';

  var pageObjIds = [];
  pages.forEach(function (pg) {
    var streamContent = pg.ops.join('\n') + '\n';
    var contentId = addObj('<< /Length ' + streamContent.length + ' >>\nstream\n' + streamContent + 'endstream');

    var annotIds = [];
    pg.links.forEach(function (lnk) {
      var r = lnk.rect;
      var uriSafe = String(lnk.uri).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
      var annotId = addObj(
        '<< /Type /Annot /Subtype /Link /Rect [' +
        r[0].toFixed(2) + ' ' + r[1].toFixed(2) + ' ' + r[2].toFixed(2) + ' ' + r[3].toFixed(2) +
        '] /Border [0 0 0] /A << /S /URI /URI (' + uriSafe + ') >> >>'
      );
      annotIds.push(annotId);
    });

    var annotsPart = annotIds.length > 0
      ? ' /Annots [' + annotIds.map(function (id) { return id + ' 0 R'; }).join(' ') + ']'
      : '';

    var pageId = addObj(
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + canvas.width.toFixed(2) + ' ' + canvas.height.toFixed(2) + ']' +
      ' /Resources << /Font ' + fontDictStr + ' >> /Contents ' + contentId + ' 0 R' + annotsPart + ' >>'
    );
    pageObjIds.push(pageId);
  });

  // Info metadata object
  var metaTitle = encodePdfWinAnsiLiteral_(metadata && metadata.title ? metadata.title : 'Resume');
  var metaAuthor = encodePdfWinAnsiLiteral_(metadata && metadata.author ? metadata.author : 'Resume Studio');
  var infoId = addObj('<< /Title ' + metaTitle + ' /Author ' + metaAuthor + ' /Creator (Resume Studio) /Producer (Resume Studio PDF Engine) >>');

  objects[0] = '<< /Type /Catalog /Pages 2 0 R >>';
  objects[1] = '<< /Type /Pages /Kids [' + pageObjIds.map(function (id) { return id + ' 0 R'; }).join(' ') + '] /Count ' + pageObjIds.length + ' >>';

  var pdfParts = ['%PDF-1.4\n'];
  var offsets = [0];
  var curOffset = pdfParts[0].length;

  for (var i = 0; i < objects.length; i++) {
    offsets.push(curOffset);
    var entry = (i + 1) + ' 0 obj\n' + objects[i] + '\nendobj\n';
    pdfParts.push(entry);
    curOffset += entry.length;
  }

  var xrefOffset = curOffset;
  pdfParts.push('xref\n');
  pdfParts.push('0 ' + (objects.length + 1) + '\n');
  pdfParts.push('0000000000 65535 f \n');
  for (var j = 1; j < offsets.length; j++) {
    var offStr = String(offsets[j]);
    while (offStr.length < 10) offStr = '0' + offStr;
    pdfParts.push(offStr + ' 00000 n \n');
  }

  pdfParts.push(
    'trailer\n<< /Size ' + (objects.length + 1) + ' /Root 1 0 R /Info ' + infoId + ' 0 R >>\n' +
    'startxref\n' + xrefOffset + '\n%%EOF\n'
  );

  return {
    pdfString: pdfParts.join(''),
    pageCount: pages.length
  };
}

/**
 * Formats date spans identically to reference PDFs (`Jan 2026 – Feb 2026`, `2024 – 2027`, etc.)
 */
function formatPdfDateSpan_(startStr, endStr, isOngoing) {
  var s = sanitizeStr_(startStr, 40);
  var e = isOngoing ? 'Present' : sanitizeStr_(endStr, 40);
  if (s && e) return s + ' \u2013 ' + e;
  return s || e || '';
}

function buildContactSpansForMode_(personal, exportMode, tplConfig) {
  var hidden = Array.isArray(personal.hiddenFields) ? personal.hiddenFields : [];
  var isHidden = function (key) { return hidden.indexOf(key) !== -1; };
  var pSize = 9.0;
  var spans = [];

  if (exportMode === 'soft') {
    var pieces = [];
    if (personal.phone && !isHidden('phone')) {
      var cleanTel = 'tel:' + String(personal.phone).replace(/[^+\d]/g, '');
      pieces.push({
        text: personal.phone,
        font: 'F4',
        size: pSize,
        color: PDF_COLORS.MUTED_GRAY,
        underline: false,
        url: tplConfig.includePhoneTelLink !== false ? cleanTel : ''
      });
    }
    if (personal.location && !isHidden('location')) {
      pieces.push({ text: personal.location, font: 'F4', size: pSize, color: PDF_COLORS.MUTED_GRAY });
    }
    if (personal.portfolioUrl && !isHidden('portfolioUrl')) {
      pieces.push({ text: 'portfolio', font: 'F4', size: pSize, color: PDF_COLORS.LINK_BLUE, underline: true, url: ensureHttpScheme_(personal.portfolioUrl) });
    }
    if (personal.email && !isHidden('email')) {
      pieces.push({ text: 'Email', font: 'F4', size: pSize, color: PDF_COLORS.LINK_BLUE, underline: true, url: 'mailto:' + personal.email });
    }
    if (personal.linkedinUrl && !isHidden('linkedinUrl')) {
      pieces.push({ text: 'Linkedin', font: 'F4', size: pSize, color: PDF_COLORS.LINK_BLUE, underline: true, url: ensureHttpScheme_(personal.linkedinUrl) });
    }
    if (personal.githubUrl && !isHidden('githubUrl')) {
      pieces.push({ text: 'GitHub', font: 'F4', size: pSize, color: PDF_COLORS.LINK_BLUE, underline: true, url: ensureHttpScheme_(personal.githubUrl) });
    }
    if (personal.websiteUrl && !isHidden('websiteUrl')) {
      pieces.push({ text: 'Website', font: 'F4', size: pSize, color: PDF_COLORS.LINK_BLUE, underline: true, url: ensureHttpScheme_(personal.websiteUrl) });
    }
    (personal.otherLinks || []).forEach(function (lnk) {
      if (lnk && lnk.label && lnk.url) {
        pieces.push({ text: lnk.label, font: 'F4', size: pSize, color: PDF_COLORS.LINK_BLUE, underline: true, url: ensureHttpScheme_(lnk.url) });
      }
    });

    pieces.forEach(function (pc, idx) {
      if (idx > 0) spans.push({ text: '   |   ', font: 'F4', size: pSize, color: PDF_COLORS.MUTED_GRAY });
      spans.push(pc);
    });
    return [spans];
  }

  // HARD COPY MODE: Identical typography/colors/layout family, printing full readable URLs without clickable link reliance
  var row1 = [];
  var row2 = [];
  if (personal.phone && !isHidden('phone')) {
    row1.push({ text: 'Phone: ', font: 'F5', size: pSize, color: PDF_COLORS.TEXT_DARK });
    row1.push({ text: personal.phone, font: 'F4', size: pSize, color: PDF_COLORS.MUTED_GRAY });
  }
  if (personal.email && !isHidden('email')) {
    if (row1.length > 0) row1.push({ text: '  |  ', font: 'F4', size: pSize, color: PDF_COLORS.MUTED_GRAY });
    row1.push({ text: 'Email: ', font: 'F5', size: pSize, color: PDF_COLORS.TEXT_DARK });
    row1.push({ text: personal.email, font: 'F4', size: pSize, color: PDF_COLORS.MUTED_GRAY });
  }
  if (personal.location && !isHidden('location')) {
    if (row1.length > 0) row1.push({ text: '  |  ', font: 'F4', size: pSize, color: PDF_COLORS.MUTED_GRAY });
    row1.push({ text: personal.location, font: 'F4', size: pSize, color: PDF_COLORS.MUTED_GRAY });
  }

  var urlEntries = [];
  if (personal.portfolioUrl && !isHidden('portfolioUrl')) urlEntries.push(['Portfolio: ', personal.portfolioUrl]);
  if (personal.linkedinUrl && !isHidden('linkedinUrl')) urlEntries.push(['LinkedIn: ', stripProtocolForDisplay_(personal.linkedinUrl)]);
  if (personal.githubUrl && !isHidden('githubUrl')) urlEntries.push(['GitHub: ', stripProtocolForDisplay_(personal.githubUrl)]);
  if (personal.websiteUrl && !isHidden('websiteUrl')) urlEntries.push(['Website: ', stripProtocolForDisplay_(personal.websiteUrl)]);
  (personal.otherLinks || []).forEach(function (lnk) {
    if (lnk && lnk.label && lnk.url) {
      urlEntries.push([lnk.label + ': ', stripProtocolForDisplay_(lnk.url)]);
    }
  });

  urlEntries.forEach(function (pair, idx) {
    if (idx > 0) row2.push({ text: '   |   ', font: 'F4', size: 8.4, color: PDF_COLORS.MUTED_GRAY });
    row2.push({ text: pair[0], font: 'F5', size: 8.4, color: PDF_COLORS.TEXT_DARK });
    row2.push({ text: pair[1], font: 'F4', size: 8.4, color: PDF_COLORS.MUTED_GRAY });
  });

  var rows = [];
  if (row1.length > 0) rows.push(row1);
  if (row2.length > 0) rows.push(row2);
  return rows;
}

/**
 * Core deterministic Vector PDF Renderer matching AKS_IT.pdf + Section 20 Soft/Hard modes.
 */
function renderResumeToVectorPdf_(renderModel, exportMode) {
  var mode = exportMode === 'hard' ? 'hard' : 'soft';
  var tpl = renderModel.templateConfig || DEFAULT_TEMPLATE_CONFIG;
  var canvas = createPdfCanvas_(tpl.paperSize || 'letter');
  var personal = renderModel.personal || {};
  var leftX = canvas.marginLeft;
  var rightX = canvas.width - canvas.marginRight;
  var contentW = canvas.contentWidth;

  var mergeLineSpans = function (lineSpans) {
    var merged = [];
    lineSpans.forEach(function (sp) {
      var prev = merged.length > 0 ? merged[merged.length - 1] : null;
      if (prev &&
          prev.font === sp.font &&
          prev.size === sp.size &&
          prev.underline === sp.underline &&
          prev.url === sp.url &&
          prev.color[0] === sp.color[0] &&
          prev.color[1] === sp.color[1] &&
          prev.color[2] === sp.color[2]) {
        prev.text += sp.text;
      } else {
        merged.push({
          text: sp.text,
          font: sp.font,
          size: sp.size,
          color: sp.color,
          underline: sp.underline,
          url: sp.url
        });
      }
    });
    return merged;
  };

  var drawCenteredSpans = function (lineSpans, baselineY) {
    var compact = mergeLineSpans(lineSpans);
    var totalW = compact.reduce(function (sum, sp) {
      return sum + measurePdfTextWidth_(sp.text, sp.font, sp.size);
    }, 0);
    var curX = Math.max(leftX, (canvas.width - totalW) / 2);
    compact.forEach(function (sp) {
      var w = canvas.drawText(sp.text, curX, baselineY, sp.font, sp.size, sp.color, {
        underline: !!sp.underline,
        url: sp.url || ''
      });
      curX += w;
    });
  };

  var drawInlineSpans = function (lineSpans, startX, baselineY) {
    var curX = startX;
    mergeLineSpans(lineSpans).forEach(function (sp) {
      var w = canvas.drawText(sp.text, curX, baselineY, sp.font, sp.size, sp.color, {
        underline: !!sp.underline,
        url: sp.url || ''
      });
      curX += w;
    });
  };

  var drawBulletList = function (bullets) {
    var bulletX = leftX + 18.0; // ~53pt
    var textX = leftX + 36.0;   // ~71pt
    var bulletWidth = rightX - textX;
    var fontSize = 9.8;
    var lineHeight = 12.6;

    (bullets || []).forEach(function (bText) {
      var clean = sanitizeStr_(bText, 1200);
      if (!clean) return;
      var lines = wrapPdfLines_(clean, 'F1', fontSize, bulletWidth);
      canvas.ensureSpace(lineHeight * Math.min(lines.length, 2));
      var baseY = canvas.getY() + 9.8;
      canvas.drawText('\u2022', bulletX, baseY, 'F4', fontSize, PDF_COLORS.TEXT_DARK);
      lines.forEach(function (ln, idx) {
        if (idx > 0 && canvas.ensureSpace(lineHeight)) {
          baseY = canvas.getY() + 9.8;
        }
        canvas.drawText(ln, textX, baseY, 'F1', fontSize, PDF_COLORS.TEXT_DARK);
        baseY += lineHeight;
      });
      canvas.setY(baseY - 9.8 + 1.2);
    });
  };

  var drawSectionHeader = function (titleText) {
    canvas.addY(5.5);
    canvas.ensureSpace(28.0);
    var baseY = canvas.getY() + 10.5;
    canvas.drawText(String(titleText || '').toUpperCase(), leftX, baseY, 'F2', 11.0, PDF_COLORS.ACCENT_BLUE);
    // Horizontal gray separator rule (#CCCCCC, 0.5pt) matching AKS_IT.pdf
    canvas.drawRect(leftX - 1.4, baseY + 4.5, contentW + 2.8, 0.55, PDF_COLORS.RULE_GRAY);
    canvas.setY(baseY + 8.0);
  };

  // --- HEADER BLOCK (Centered) ---
  var nameText = String(personal.fullName || 'YOUR NAME').toUpperCase();
  var nameY = canvas.getY() + 14.0;
  var nameW = measurePdfTextWidth_(nameText, 'F5', 18.0);
  canvas.drawText(nameText, Math.max(leftX, (canvas.width - nameW) / 2), nameY, 'F5', 18.0, PDF_COLORS.NAME_DARK);
  canvas.setY(nameY + 4.0);

  if (personal.headline) {
    var headY = canvas.getY() + 10.5;
    var headW = measurePdfTextWidth_(personal.headline, 'F2', 11.0);
    canvas.drawText(personal.headline, Math.max(leftX, (canvas.width - headW) / 2), headY, 'F2', 11.0, PDF_COLORS.ACCENT_BLUE);
    canvas.setY(headY + 3.5);
  }

  var contactRows = buildContactSpansForMode_(personal, mode, tpl);
  contactRows.forEach(function (rowSpans) {
    var wrapped = wrapInlineSpans_(rowSpans, contentW);
    wrapped.forEach(function (line) {
      var cY = canvas.getY() + 9.5;
      drawCenteredSpans(line, cY);
      canvas.setY(cY + 2.5);
    });
  });

  if (personal.summary && (!personal.hiddenFields || personal.hiddenFields.indexOf('summary') === -1)) {
    var sumLines = wrapPdfLines_(personal.summary, 'F1', 9.5, contentW);
    canvas.addY(2.0);
    sumLines.forEach(function (ln) {
      canvas.ensureSpace(12.5);
      var sy = canvas.getY() + 9.5;
      canvas.drawText(ln, leftX, sy, 'F1', 9.5, PDF_COLORS.TEXT_DARK);
      canvas.setY(sy + 2.8);
    });
  }

  // --- SECTIONS ---
  (renderModel.sections || []).forEach(function (section) {
    drawSectionHeader(section.title);

    if (section.sectionKey === 'skills') {
      section.items.forEach(function (cat) {
        var activeSkills = (cat.skills || []).filter(function (s) { return s.included !== false; }).map(function (s) { return s.name; });
        if (activeSkills.length === 0) return;
        var rowSpans = [
          { text: cat.categoryName + ': ', font: 'F2', size: 9.8, color: PDF_COLORS.TEXT_DARK },
          { text: activeSkills.join(', '), font: 'F1', size: 9.8, color: PDF_COLORS.TEXT_DARK }
        ];
        var wrapped = wrapInlineSpans_(rowSpans, contentW);
        wrapped.forEach(function (line) {
          canvas.ensureSpace(13.0);
          var y = canvas.getY() + 9.8;
          drawInlineSpans(line, leftX, y);
          canvas.setY(y + 3.2);
        });
      });
    } else if (section.sectionKey === 'experience') {
      section.items.forEach(function (exp, idx) {
        if (idx > 0) canvas.addY(3.5);
        canvas.ensureSpace(32.0);
        var baseY = canvas.getY() + 10.0;
        canvas.drawText(exp.jobTitle || '', leftX, baseY, 'F2', 10.4, PDF_COLORS.TEXT_DARK);

        var dateStr = formatPdfDateSpan_(exp.startDate, exp.endDate, exp.isCurrent);
        if (dateStr) {
          var dw = measurePdfTextWidth_(dateStr, 'F3', 9.8);
          canvas.drawText(dateStr, rightX - dw, baseY, 'F3', 9.8, PDF_COLORS.MUTED_GRAY);
        }
        canvas.setY(baseY + 2.8);

        var subParts = [exp.companyName || ''];
        if (exp.location) subParts.push(exp.location);
        var subText = subParts.filter(Boolean).join(' \u00B7 ');
        if (subText) {
          var subY = canvas.getY() + 9.8;
          canvas.drawText(subText, leftX, subY, 'F3', 9.8, PDF_COLORS.MUTED_GRAY);
          canvas.setY(subY + 2.8);
        }

        var bullets = [].concat(exp.responsibilities || []).concat(exp.achievements || []);
        drawBulletList(bullets);
      });
    } else if (section.sectionKey === 'projects') {
      section.items.forEach(function (proj, idx) {
        if (idx > 0) canvas.addY(4.0);
        canvas.ensureSpace(34.0);
        var baseY = canvas.getY() + 10.0;
        canvas.drawText(proj.title || '', leftX, baseY, 'F2', 10.4, PDF_COLORS.TEXT_DARK);

        if (tpl.showProjectDates) {
          var pDate = formatPdfDateSpan_(proj.startDate, proj.endDate, proj.isOngoing);
          if (pDate) {
            var pdw = measurePdfTextWidth_(pDate, 'F3', 9.5);
            canvas.drawText(pDate, rightX - pdw, baseY, 'F3', 9.5, PDF_COLORS.MUTED_GRAY);
          }
        }
        canvas.setY(baseY + 2.8);

        // Tech & Project Links line
        var techList = Array.isArray(proj.technologies) ? proj.technologies.join(', ') : '';
        var subSpans = [];
        if (techList) {
          subSpans.push({ text: 'Tech: ' + techList, font: 'F3', size: 9.5, color: PDF_COLORS.MUTED_GRAY });
        }
        if (mode === 'soft') {
          if (proj.githubUrl) {
            if (subSpans.length > 0) subSpans.push({ text: '  |  ', font: 'F3', size: 9.5, color: PDF_COLORS.MUTED_GRAY });
            subSpans.push({ text: 'GitHub', font: 'F3', size: 9.5, color: PDF_COLORS.LINK_BLUE, underline: true, url: ensureHttpScheme_(proj.githubUrl) });
          }
          if (proj.liveDemoUrl) {
            if (subSpans.length > 0) subSpans.push({ text: '  |  ', font: 'F3', size: 9.5, color: PDF_COLORS.MUTED_GRAY });
            subSpans.push({ text: 'Live Demo', font: 'F3', size: 9.5, color: PDF_COLORS.LINK_BLUE, underline: true, url: ensureHttpScheme_(proj.liveDemoUrl) });
          }
        } else {
          if (proj.githubUrl) {
            if (subSpans.length > 0) subSpans.push({ text: '  |  ', font: 'F3', size: 9.1, color: PDF_COLORS.MUTED_GRAY });
            subSpans.push({ text: 'GitHub: ', font: 'F2', size: 8.9, color: PDF_COLORS.MUTED_GRAY });
            subSpans.push({ text: stripProtocolForDisplay_(proj.githubUrl), font: 'F1', size: 8.9, color: PDF_COLORS.ACCENT_BLUE });
          }
          if (proj.liveDemoUrl) {
            if (subSpans.length > 0) subSpans.push({ text: '  |  ', font: 'F3', size: 9.1, color: PDF_COLORS.MUTED_GRAY });
            subSpans.push({ text: 'Live: ', font: 'F2', size: 8.9, color: PDF_COLORS.MUTED_GRAY });
            subSpans.push({ text: stripProtocolForDisplay_(proj.liveDemoUrl), font: 'F1', size: 8.9, color: PDF_COLORS.ACCENT_BLUE });
          }
        }

        if (subSpans.length > 0) {
          var wrappedSub = wrapInlineSpans_(subSpans, contentW);
          wrappedSub.forEach(function (ln) {
            canvas.ensureSpace(12.5);
            var sy = canvas.getY() + 9.5;
            drawInlineSpans(ln, leftX, sy);
            canvas.setY(sy + 2.8);
          });
        }

        var pBullets = (proj.bullets && proj.bullets.length > 0)
          ? proj.bullets
          : (proj.description ? [proj.description] : []);
        drawBulletList(pBullets);
      });
    } else if (section.sectionKey === 'education') {
      section.items.forEach(function (edu, idx) {
        if (idx > 0) canvas.addY(2.5);
        canvas.ensureSpace(26.0);
        var baseY = canvas.getY() + 10.0;
        var degTitle = edu.degree + (edu.specialization ? ' (' + edu.specialization + ')' : '');
        canvas.drawText(degTitle, leftX, baseY, 'F2', 10.4, PDF_COLORS.TEXT_DARK);

        var yrSpan = formatPdfDateSpan_(edu.startYear, edu.passingYear, false);
        if (yrSpan) {
          var yw = measurePdfTextWidth_(yrSpan, 'F3', 9.8);
          canvas.drawText(yrSpan, rightX - yw, baseY, 'F3', 9.8, PDF_COLORS.MUTED_GRAY);
        }
        canvas.setY(baseY + 2.6);

        var instParts = [];
        if (edu.institution) instParts.push(edu.institution);
        if (edu.universityOrBoard) instParts.push(edu.universityOrBoard);
        var instLine = instParts.join(', ');
        if (edu.scoreValue) {
          instLine += (instLine ? ' \u00B7 ' : '') + (edu.scoreType ? edu.scoreType + ': ' : '') + edu.scoreValue;
        }
        if (edu.additionalDetails) {
          instLine += (instLine ? ' \u00B7 ' : '') + edu.additionalDetails;
        }
        if (instLine) {
          var wrappedEdu = wrapPdfLines_(instLine, 'F3', 9.8, contentW);
          wrappedEdu.forEach(function (ln) {
            canvas.ensureSpace(12.5);
            var ey = canvas.getY() + 9.8;
            canvas.drawText(ln, leftX, ey, 'F3', 9.8, PDF_COLORS.MUTED_GRAY);
            canvas.setY(ey + 2.8);
          });
        }
      });
    } else if (section.sectionKey === 'achievements') {
      section.items.forEach(function (ach, idx) {
        if (idx > 0) canvas.addY(3.0);
        canvas.ensureSpace(26.0);
        var baseY = canvas.getY() + 10.0;
        var heading = ach.title + (ach.organization ? ' | ' + ach.organization : '');
        canvas.drawText(heading, leftX, baseY, 'F2', 10.4, PDF_COLORS.TEXT_DARK);
        if (ach.date) {
          var aw = measurePdfTextWidth_(ach.date, 'F3', 9.8);
          canvas.drawText(ach.date, rightX - aw, baseY, 'F3', 9.8, PDF_COLORS.MUTED_GRAY);
        }
        canvas.setY(baseY + 2.8);

        var aBullets = (ach.bullets && ach.bullets.length > 0)
          ? ach.bullets
          : (ach.description ? [ach.description] : []);
        drawBulletList(aBullets);

        if (ach.url) {
          var linkLine = mode === 'soft'
            ? [{ text: 'Reference Link', font: 'F3', size: 9.0, color: PDF_COLORS.LINK_BLUE, underline: true, url: ensureHttpScheme_(ach.url) }]
            : [{ text: 'Link: ' + stripProtocolForDisplay_(ach.url), font: 'F1', size: 8.8, color: PDF_COLORS.ACCENT_BLUE }];
          canvas.ensureSpace(12.5);
          var ly = canvas.getY() + 9.2;
          drawInlineSpans(linkLine, leftX + 36.0, ly);
          canvas.setY(ly + 2.5);
        }
      });
    } else if (section.sectionKey === 'certifications') {
      var bulletX = leftX + 18.0;
      var textX = leftX + 36.0;
      var cWidth = rightX - textX;
      section.items.forEach(function (cert) {
        var certLabel = cert.name + (cert.issuingOrganization ? ' \u2013 ' + cert.issuingOrganization : '');
        var spans = [{ text: certLabel, font: 'F1', size: 9.8, color: PDF_COLORS.TEXT_DARK }];
        if (cert.verificationUrl && tpl.showCertificateVerifyLink !== false) {
          if (mode === 'soft') {
            spans.push({ text: ' (', font: 'F1', size: 9.8, color: PDF_COLORS.MUTED_GRAY });
            spans.push({ text: 'Verify', font: 'F1', size: 9.8, color: PDF_COLORS.LINK_BLUE, underline: true, url: ensureHttpScheme_(cert.verificationUrl) });
            spans.push({ text: ')', font: 'F1', size: 9.8, color: PDF_COLORS.MUTED_GRAY });
          } else {
            spans.push({ text: ' \u2014 Verify: ', font: 'F1', size: 8.9, color: PDF_COLORS.MUTED_GRAY });
            spans.push({ text: stripProtocolForDisplay_(cert.verificationUrl), font: 'F1', size: 8.9, color: PDF_COLORS.ACCENT_BLUE });
          }
        }
        var lines = wrapInlineSpans_(spans, cWidth);
        canvas.ensureSpace(12.8 * Math.min(lines.length, 2));
        var baseY = canvas.getY() + 9.8;
        canvas.drawText('\u2022', bulletX, baseY, 'F4', 9.8, PDF_COLORS.TEXT_DARK);
        lines.forEach(function (ln, li) {
          if (li > 0 && canvas.ensureSpace(12.6)) {
            baseY = canvas.getY() + 9.8;
          }
          drawInlineSpans(ln, textX, baseY);
          baseY += 12.6;
        });
        canvas.setY(baseY - 9.8 + 1.2);
      });
    } else {
      // Custom sections
      section.items.forEach(function (item, idx) {
        if (idx > 0) canvas.addY(2.5);
        canvas.ensureSpace(24.0);
        var baseY = canvas.getY() + 10.0;
        canvas.drawText(item.title || '', leftX, baseY, 'F2', 10.2, PDF_COLORS.TEXT_DARK);
        if (item.dateRange) {
          var cw = measurePdfTextWidth_(item.dateRange, 'F3', 9.5);
          canvas.drawText(item.dateRange, rightX - cw, baseY, 'F3', 9.5, PDF_COLORS.MUTED_GRAY);
        }
        canvas.setY(baseY + 2.6);
        if (item.subtitle) {
          var sy = canvas.getY() + 9.5;
          canvas.drawText(item.subtitle, leftX, sy, 'F3', 9.5, PDF_COLORS.MUTED_GRAY);
          canvas.setY(sy + 2.6);
        }
        if (item.bullets && item.bullets.length > 0) {
          drawBulletList(item.bullets);
        } else if (item.description) {
          var dLines = wrapPdfLines_(item.description, 'F1', 9.7, contentW);
          dLines.forEach(function (ln) {
            canvas.ensureSpace(12.5);
            var dy = canvas.getY() + 9.5;
            canvas.drawText(ln, leftX, dy, 'F1', 9.7, PDF_COLORS.TEXT_DARK);
            canvas.setY(dy + 2.8);
          });
        }
        if (item.url) {
          var uSpans = mode === 'soft'
            ? [{ text: 'Link', font: 'F3', size: 9.0, color: PDF_COLORS.LINK_BLUE, underline: true, url: ensureHttpScheme_(item.url) }]
            : [{ text: 'URL: ' + stripProtocolForDisplay_(item.url), font: 'F1', size: 8.8, color: PDF_COLORS.ACCENT_BLUE }];
          canvas.ensureSpace(12.5);
          var uy = canvas.getY() + 9.2;
          drawInlineSpans(uSpans, leftX, uy);
          canvas.setY(uy + 2.5);
        }
      });
    }
  });

  return serializePdfDocument_(canvas, {
    title: (personal.fullName || 'Resume') + ' - ' + (renderModel.targetRole || 'Resume'),
    author: personal.fullName || 'Resume Studio'
  });
}

/**
 * Secondary optional Google Docs engine (supports arbitrary Unicode/Devanagari scripts).
 */
function renderResumeViaGoogleDocs_(renderModel, exportMode, fileName) {
  var mode = exportMode === 'hard' ? 'hard' : 'soft';
  var tpl = renderModel.templateConfig || DEFAULT_TEMPLATE_CONFIG;
  var personal = renderModel.personal || {};
  var doc = DocumentApp.create(fileName.replace(/\.pdf$/i, '') + '_TMP');
  var body = doc.getBody();
  var isA4 = String(tpl.paperSize || '').toLowerCase() === 'a4';
  body.setPageWidth(isA4 ? 595.28 : 612);
  body.setPageHeight(isA4 ? 841.89 : 792);
  body.setMarginTop(26);
  body.setMarginBottom(32);
  body.setMarginLeft(35);
  body.setMarginRight(35);

  var nameP = body.appendParagraph(String(personal.fullName || 'YOUR NAME').toUpperCase());
  nameP.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
  nameP.setSpacingBefore(0);
  nameP.setSpacingAfter(2);
  nameP.editAsText().setFontFamily('Times New Roman').setFontSize(18).setBold(true).setForegroundColor('#1a1a1a');

  if (personal.headline) {
    var headP = body.appendParagraph(personal.headline);
    headP.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
    headP.setSpacingBefore(0);
    headP.setSpacingAfter(2);
    headP.editAsText().setFontFamily('Carlito').setFontSize(11).setBold(true).setForegroundColor('#1f6fb2');
  }

  var contactRows = buildContactSpansForMode_(personal, mode, tpl);
  contactRows.forEach(function (spans) {
    var p = body.appendParagraph('');
    p.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
    p.setSpacingBefore(0);
    p.setSpacingAfter(2);
    spans.forEach(function (sp) {
      var t = p.appendText(sp.text);
      t.setFontFamily('Times New Roman').setFontSize(sp.size || 9).setForegroundColor(sp.underline ? '#0563c1' : '#555555');
      if (sp.underline) t.setUnderline(true);
      if (sp.url) t.setLinkUrl(sp.url);
    });
  });

  (renderModel.sections || []).forEach(function (section) {
    var hP = body.appendParagraph(String(section.title || '').toUpperCase());
    hP.setSpacingBefore(8);
    hP.setSpacingAfter(1);
    hP.editAsText().setFontFamily('Carlito').setFontSize(11).setBold(true).setForegroundColor('#1f6fb2');

    var hr = body.appendHorizontalRule();
    var hrP = hr.getParent().asParagraph();
    hrP.setSpacingBefore(0);
    hrP.setSpacingAfter(3);

    section.items.forEach(function (item) {
      if (section.sectionKey === 'skills') {
        var active = (item.skills || []).filter(function (s) { return s.included !== false; }).map(function (s) { return s.name; });
        if (active.length === 0) return;
        var sp = body.appendParagraph('');
        sp.setSpacingBefore(0);
        sp.setSpacingAfter(2);
        sp.appendText(item.categoryName + ': ').setFontFamily('Carlito').setFontSize(10).setBold(true).setForegroundColor('#1a1a1a');
        sp.appendText(active.join(', ')).setFontFamily('Carlito').setFontSize(10).setBold(false).setForegroundColor('#1a1a1a');
      } else if (section.sectionKey === 'certifications') {
        var cp = body.appendParagraph('\u2022  ' + item.name + (item.issuingOrganization ? ' \u2013 ' + item.issuingOrganization : ''));
        cp.setIndentStart(36);
        cp.setIndentFirstLine(18);
        cp.setSpacingBefore(0);
        cp.setSpacingAfter(2);
        cp.editAsText().setFontFamily('Carlito').setFontSize(10).setForegroundColor('#1a1a1a');
        if (item.verificationUrl) {
          if (mode === 'soft') {
            cp.appendText(' (').setFontFamily('Carlito').setFontSize(10).setForegroundColor('#555555');
            cp.appendText('Verify').setFontFamily('Carlito').setFontSize(10).setForegroundColor('#0563c1').setUnderline(true).setLinkUrl(ensureHttpScheme_(item.verificationUrl));
            cp.appendText(')').setFontFamily('Carlito').setFontSize(10).setForegroundColor('#555555');
          } else {
            cp.appendText(' \u2014 Verify: ' + stripProtocolForDisplay_(item.verificationUrl)).setFontFamily('Carlito').setFontSize(9).setForegroundColor('#1f6fb2');
          }
        }
      } else {
        var titleStr = item.jobTitle || item.title || item.degree || '';
        var dateStr = section.sectionKey === 'experience'
          ? formatPdfDateSpan_(item.startDate, item.endDate, item.isCurrent)
          : (section.sectionKey === 'education'
            ? formatPdfDateSpan_(item.startYear, item.passingYear, false)
            : (item.date || item.dateRange || ''));
        if (section.sectionKey === 'achievements' && item.organization) {
          titleStr += ' | ' + item.organization;
        }
        var tbl = body.appendTable([[titleStr, dateStr || '']]);
        tbl.setBorderWidth(0);
        var r = tbl.getRow(0);
        r.getCell(0).setPaddingTop(1).setPaddingBottom(0).setPaddingLeft(0).setPaddingRight(0)
          .editAsText().setFontFamily('Carlito').setFontSize(10.5).setBold(true).setForegroundColor('#1a1a1a');
        var c1 = r.getCell(1).setPaddingTop(1).setPaddingBottom(0).setPaddingLeft(0).setPaddingRight(0);
        c1.getChild(0).asParagraph().setAlignment(DocumentApp.HorizontalAlignment.RIGHT);
        c1.editAsText().setFontFamily('Carlito').setFontSize(10).setItalic(true).setForegroundColor('#555555');

        var bullets = item.responsibilities || item.bullets || [];
        bullets.forEach(function (b) {
          var bp = body.appendParagraph('\u2022  ' + b);
          bp.setIndentStart(36).setIndentFirstLine(18).setSpacingBefore(0).setSpacingAfter(2);
          bp.editAsText().setFontFamily('Carlito').setFontSize(10).setForegroundColor('#1a1a1a');
        });
      }
    });
  });

  // Remove initial blank paragraph if present
  try {
    if (body.getNumChildren() > 1 && body.getChild(0).asParagraph().getText() === '') {
      body.removeChild(body.getChild(0));
    }
  } catch (ignore) {}

  doc.saveAndClose();
  var docFile = DriveApp.getFileById(doc.getId());
  var pdfBlob = docFile.getAs(MimeType.PDF).setName(fileName);
  docFile.setTrashed(true);
  return pdfBlob;
}

function buildGeneratedPdfFilename_(renderModel, exportMode, versionNumber, companyName) {
  var namePart = sanitizeFilenamePart_(renderModel.personal.fullName, 'Candidate');
  var rolePart = sanitizeFilenamePart_(renderModel.targetRole || renderModel.profileName, 'Resume');
  var compPart = companyName ? '_' + sanitizeFilenamePart_(companyName, '') : '';
  var modePart = exportMode === 'hard' ? '_HardCopy' : '_SoftCopy';
  return namePart + '_' + rolePart + compPart + modePart + '_v' + versionNumber + '_Resume.pdf';
}

function generateAndSaveResumePdf_(payload, actor) {
  assertRequired_(payload.profileId, 'Profile ID');
  var exportMode = payload.exportType === 'hard' ? 'hard' : 'soft';

  // Ensure latest draft edits are persisted cleanly before generating
  var ws;
  if (payload.draft) {
    var draftToSave = deepClone_(payload.draft);
    draftToSave.profileId = payload.profileId;
    saveResumeDraft_(draftToSave, actor);
  }
  ws = getOrCreateResumeWorkspace_(payload.profileId);

  var renderModel = resolveDraftToRenderModel_(ws.profile, ws.draft, ws.master.personalInfo);
  var companyName = sanitizeStr_(payload.companyName || ws.draft.companyName, 140);
  var jobTitle = sanitizeStr_(payload.jobTitle || ws.draft.jobTitle || ws.profile.targetRole, 140);
  var resumeName = sanitizeStr_(payload.resumeName, 180) || (renderModel.profileName + (companyName ? ' - ' + companyName : ''));

  // Determine next version number for this profile
  var existingVersions = getAllRows_(SHEETS.RESUME_VERSIONS).filter(function (v) {
    return String(v.profileId) === String(ws.profile.id);
  });
  var nextVersion = existingVersions.reduce(function (m, v) {
    return Math.max(m, toNumber_(v.versionNumber, 0));
  }, 0) + 1;

  var fileName = buildGeneratedPdfFilename_(renderModel, exportMode, nextVersion, companyName);
  var pdfEngine = (renderModel.templateConfig && renderModel.templateConfig.pdfEngine) || 'vector';

  var pdfBlob;
  var pageCount = 1;
  if (pdfEngine === 'gdocs') {
    pdfBlob = renderResumeViaGoogleDocs_(renderModel, exportMode, fileName);
  } else {
    var vecResult = renderResumeToVectorPdf_(renderModel, exportMode);
    pageCount = vecResult.pageCount;
    pdfBlob = Utilities.newBlob(vecResult.pdfString, 'application/pdf', fileName);
  }

  var driveFile = saveBlobToDrive_('resumes', pdfBlob, ws.profile.name);
  var base64Pdf = Utilities.base64Encode(pdfBlob.getBytes());
  var now = nowIso_();

  // Extract selected summary lists for ResumeVersions traceability
  var selectedSkills = [];
  var selectedSkillIds = [];
  var selectedProjects = [];
  var selectedProjectIds = [];
  var selectedEducation = [];
  var selectedExperience = [];

  (renderModel.sections || []).forEach(function (sec) {
    if (sec.sectionKey === 'skills') {
      sec.items.forEach(function (c) {
        var names = (c.skills || []).filter(function (s) { return s.included !== false; }).map(function (s) {
          if (s.id) selectedSkillIds.push(s.id);
          return s.name;
        });
        selectedSkills.push({ category: c.categoryName, skills: names });
      });
    } else if (sec.sectionKey === 'projects') {
      sec.items.forEach(function (p) {
        if (p._masterId) selectedProjectIds.push(p._masterId);
        selectedProjects.push({ id: p._masterId || '', title: p.title });
      });
    } else if (sec.sectionKey === 'education') {
      sec.items.forEach(function (e) {
        selectedEducation.push({ id: e._masterId || '', degree: e.degree, institution: e.institution });
      });
    } else if (sec.sectionKey === 'experience') {
      sec.items.forEach(function (ex) {
        selectedExperience.push({ id: ex._masterId || '', jobTitle: ex.jobTitle, companyName: ex.companyName });
      });
    }
  });

  // Save immutable historical snapshot in ResumeVersions
  var versionRecord = insertRow_(SHEETS.RESUME_VERSIONS, {
    id: generateId_('ver'),
    profileId: ws.profile.id,
    draftId: ws.draft.id,
    resumeName: resumeName,
    profileName: ws.profile.name,
    jobTitle: jobTitle,
    companyName: companyName,
    jobDescription: sanitizeStr_(payload.jobDescription || ws.draft.jobDescription, 15000),
    versionNumber: nextVersion,
    exportType: exportMode,
    selectedSkillsJson: safeJsonStringify_(selectedSkills, '[]'),
    selectedProjectsJson: safeJsonStringify_(selectedProjects, '[]'),
    selectedEducationJson: safeJsonStringify_(selectedEducation, '[]'),
    selectedExperienceJson: safeJsonStringify_(selectedExperience, '[]'),
    fullSnapshotJson: safeJsonStringify_({
      renderModel: renderModel,
      draftSnapshot: ws.draft
    }),
    pdfFileId: driveFile.fileId,
    pdfFileName: driveFile.fileName,
    generatedDate: now,
    status: 'active'
  });

  var genRecord = insertRow_(SHEETS.GENERATED_RESUMES, {
    id: generateId_('gen'),
    versionId: versionRecord.id,
    profileId: ws.profile.id,
    resumeName: resumeName,
    profileName: ws.profile.name,
    jobTitle: jobTitle,
    companyName: companyName,
    exportType: exportMode,
    versionNumber: nextVersion,
    pdfFileId: driveFile.fileId,
    pdfFileName: driveFile.fileName,
    fileSizeBytes: driveFile.sizeBytes,
    pageCount: pageCount,
    generatedDate: now,
    status: 'active'
  });

  incrementSkillUsage_(selectedSkillIds);
  incrementProjectUsage_(selectedProjectIds);
  logActivity_('GENERATE_PDF', 'GeneratedResume', genRecord.id, 'Generated ' + exportMode + ' copy PDF: ' + driveFile.fileName, actor);

  return {
    fileId: driveFile.fileId,
    fileName: driveFile.fileName,
    mimeType: 'application/pdf',
    sizeBytes: driveFile.sizeBytes,
    pageCount: pageCount,
    exportType: exportMode,
    versionNumber: nextVersion,
    base64Pdf: base64Pdf,
    versionRecord: hydrateResumeVersion_(versionRecord),
    generatedRecord: hydrateGeneratedResume_(genRecord)
  };
}

function hydrateResumeVersion_(row) {
  return {
    id: row.id,
    profileId: row.profileId,
    draftId: row.draftId,
    resumeName: sanitizeStr_(row.resumeName, 180),
    profileName: sanitizeStr_(row.profileName, 120),
    jobTitle: sanitizeStr_(row.jobTitle, 140),
    companyName: sanitizeStr_(row.companyName, 140),
    jobDescription: sanitizeStr_(row.jobDescription, 15000),
    versionNumber: toNumber_(row.versionNumber, 1),
    exportType: row.exportType || 'soft',
    selectedSkills: safeJsonParse_(row.selectedSkillsJson, []),
    selectedProjects: safeJsonParse_(row.selectedProjectsJson, []),
    selectedEducation: safeJsonParse_(row.selectedEducationJson, []),
    selectedExperience: safeJsonParse_(row.selectedExperienceJson, []),
    fullSnapshot: safeJsonParse_(row.fullSnapshotJson, {}),
    pdfFileId: row.pdfFileId || '',
    pdfFileName: row.pdfFileName || '',
    generatedDate: row.generatedDate || row.createdAt || '',
    createdAt: row.createdAt || '',
    updatedAt: row.updatedAt || ''
  };
}

function hydrateGeneratedResume_(row) {
  return {
    id: row.id,
    versionId: row.versionId,
    profileId: row.profileId,
    resumeName: sanitizeStr_(row.resumeName, 180),
    profileName: sanitizeStr_(row.profileName, 120),
    jobTitle: sanitizeStr_(row.jobTitle, 140),
    companyName: sanitizeStr_(row.companyName, 140),
    exportType: row.exportType || 'soft',
    versionNumber: toNumber_(row.versionNumber, 1),
    pdfFileId: row.pdfFileId || '',
    pdfFileName: row.pdfFileName || '',
    fileSizeBytes: toNumber_(row.fileSizeBytes, 0),
    pageCount: toNumber_(row.pageCount, 1),
    generatedDate: row.generatedDate || row.createdAt || ''
  };
}

function getResumeHistoryList_() {
  var versions = getAllRows_(SHEETS.RESUME_VERSIONS).map(hydrateResumeVersion_);
  var generated = getAllRows_(SHEETS.GENERATED_RESUMES).map(hydrateGeneratedResume_);
  var genByVerId = {};
  generated.forEach(function (g) { genByVerId[g.versionId] = g; });

  return versions.map(function (v) {
    v.generatedMeta = genByVerId[v.id] || null;
    return v;
  }).sort(function (a, b) {
    return String(b.generatedDate || '').localeCompare(String(a.generatedDate || ''));
  });
}

function regeneratePdfFromVersion_(versionId, exportTypeOverride, actor) {
  assertRequired_(versionId, 'Version ID');
  var vRow = findRowById_(SHEETS.RESUME_VERSIONS, versionId);
  if (!vRow) throw createValidationError_('Resume version not found.');
  var ver = hydrateResumeVersion_(vRow);
  var renderModel = ver.fullSnapshot && ver.fullSnapshot.renderModel ? ver.fullSnapshot.renderModel : null;
  if (!renderModel) throw createValidationError_('Historical snapshot data missing for this version.');

  var mode = exportTypeOverride === 'hard' ? 'hard' : (exportTypeOverride === 'soft' ? 'soft' : ver.exportType);
  var nextVer = getAllRows_(SHEETS.RESUME_VERSIONS).filter(function (r) {
    return String(r.profileId) === String(ver.profileId);
  }).reduce(function (m, r) { return Math.max(m, toNumber_(r.versionNumber, 0)); }, 0) + 1;

  var fileName = buildGeneratedPdfFilename_(renderModel, mode, nextVer, ver.companyName);
  var vecResult = renderResumeToVectorPdf_(renderModel, mode);
  var pdfBlob = Utilities.newBlob(vecResult.pdfString, 'application/pdf', fileName);
  var driveFile = saveBlobToDrive_('resumes', pdfBlob, ver.profileName);
  var now = nowIso_();

  var newVer = insertRow_(SHEETS.RESUME_VERSIONS, {
    id: generateId_('ver'),
    profileId: ver.profileId,
    draftId: ver.draftId,
    resumeName: ver.resumeName + ' (Regenerated)',
    profileName: ver.profileName,
    jobTitle: ver.jobTitle,
    companyName: ver.companyName,
    jobDescription: ver.jobDescription,
    versionNumber: nextVer,
    exportType: mode,
    selectedSkillsJson: safeJsonStringify_(ver.selectedSkills),
    selectedProjectsJson: safeJsonStringify_(ver.selectedProjects),
    selectedEducationJson: safeJsonStringify_(ver.selectedEducation),
    selectedExperienceJson: safeJsonStringify_(ver.selectedExperience),
    fullSnapshotJson: safeJsonStringify_(ver.fullSnapshot),
    pdfFileId: driveFile.fileId,
    pdfFileName: driveFile.fileName,
    generatedDate: now,
    status: 'active'
  });

  var newGen = insertRow_(SHEETS.GENERATED_RESUMES, {
    id: generateId_('gen'),
    versionId: newVer.id,
    profileId: ver.profileId,
    resumeName: newVer.resumeName,
    profileName: ver.profileName,
    jobTitle: ver.jobTitle,
    companyName: ver.companyName,
    exportType: mode,
    versionNumber: nextVer,
    pdfFileId: driveFile.fileId,
    pdfFileName: driveFile.fileName,
    fileSizeBytes: driveFile.sizeBytes,
    pageCount: vecResult.pageCount,
    generatedDate: now,
    status: 'active'
  });

  logActivity_('REGENERATE_PDF', 'ResumeVersion', newVer.id, 'Regenerated historical PDF: ' + driveFile.fileName, actor);
  return {
    fileId: driveFile.fileId,
    fileName: driveFile.fileName,
    base64Pdf: Utilities.base64Encode(pdfBlob.getBytes()),
    versionRecord: hydrateResumeVersion_(newVer),
    generatedRecord: hydrateGeneratedResume_(newGen)
  };
}

function restoreVersionToDraft_(versionId, actor) {
  assertRequired_(versionId, 'Version ID');
  var vRow = findRowById_(SHEETS.RESUME_VERSIONS, versionId);
  if (!vRow) throw createValidationError_('Resume version not found.');
  var ver = hydrateResumeVersion_(vRow);
  var draftSnapshot = ver.fullSnapshot && ver.fullSnapshot.draftSnapshot ? ver.fullSnapshot.draftSnapshot : null;
  if (!draftSnapshot) throw createValidationError_('Cannot restore: draft snapshot missing.');

  var payload = deepClone_(draftSnapshot);
  payload.profileId = ver.profileId;
  payload.draftName = ver.resumeName + ' (Restored v' + ver.versionNumber + ')';
  var restored = saveResumeDraft_(payload, actor);
  logActivity_('RESTORE_VERSION', 'ResumeDraft', restored.id, 'Restored version v' + ver.versionNumber + ' to draft', actor);
  return restored;
}

function renameResumeHistory_(versionId, newName, actor) {
  assertRequired_(versionId, 'Version ID');
  assertRequired_(newName, 'Resume Name');
  var cleanName = sanitizeStr_(newName, 180);
  var updatedVer = updateRow_(SHEETS.RESUME_VERSIONS, versionId, { resumeName: cleanName });
  if (!updatedVer) throw createValidationError_('Resume version not found.');

  var gens = getAllRows_(SHEETS.GENERATED_RESUMES).filter(function (g) {
    return String(g.versionId) === String(versionId);
  });
  gens.forEach(function (g) {
    updateRow_(SHEETS.GENERATED_RESUMES, g.id, { resumeName: cleanName });
  });
  logActivity_('RENAME', 'ResumeVersion', versionId, 'Renamed resume to: ' + cleanName, actor);
  return hydrateResumeVersion_(updatedVer);
}

function deleteResumeHistory_(versionId, alsoDeleteDriveFile, actor) {
  assertRequired_(versionId, 'Version ID');
  var vRow = findRowById_(SHEETS.RESUME_VERSIONS, versionId);
  if (!vRow) throw createValidationError_('Resume version not found.');

  if (alsoDeleteDriveFile && vRow.pdfFileId) {
    trashDriveFile_(vRow.pdfFileId);
  }
  deleteRowsWhere_(SHEETS.GENERATED_RESUMES, function (g) {
    return String(g.versionId) === String(versionId);
  });
  deleteRow_(SHEETS.RESUME_VERSIONS, versionId, true);
  logActivity_('DELETE', 'ResumeVersion', versionId, 'Deleted resume history entry: ' + vRow.resumeName, actor);
  return { deletedId: versionId };
}
