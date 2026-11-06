<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform" xmlns:atom="http://www.w3.org/2005/Atom">
  <xsl:output method="html" encoding="UTF-8" indent="yes"/>
  <xsl:template match="/rss/channel">
    <xsl:variable name="ar" select="language = 'ar'"/>
    <html>
      <xsl:attribute name="lang"><xsl:value-of select="language"/></xsl:attribute>
      <xsl:if test="$ar"><xsl:attribute name="dir">rtl</xsl:attribute></xsl:if>
      <head>
        <meta charset="utf-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1"/>
        <title><xsl:value-of select="title"/></title>
        <style>
          body{margin:0;background:#f5f3ed;color:#20241f;font:16px/1.55 system-ui,sans-serif}
          main{max-width:720px;margin:0 auto;padding:24px 16px 48px}
          h1{font-family:Georgia,serif;color:#184b3a;font-size:1.6rem;margin:0 0 8px}
          .hint{background:#fff;border:1px solid #d9d5c7;border-radius:10px;padding:12px 14px;margin:16px 0 24px;font-size:.95rem}
          code{display:block;margin-top:8px;padding:8px;background:#eee9dc;border-radius:6px;word-break:break-all;font-size:.85rem;direction:ltr;text-align:left}
          article{border-top:1px solid #d9d5c7;padding:14px 0}
          article h2{font-size:1.05rem;margin:0 0 2px}
          article h2 a{color:#184b3a}
          time{font-size:.85rem;color:#5a6058}
          p{margin:6px 0 0;white-space:pre-line}
          @media (prefers-color-scheme:dark){body{background:#14181a;color:#e8e6df}h1,article h2 a{color:#7fc4a6}.hint{background:#1c2124;border-color:#2e3538}code{background:#262c2f}article{border-color:#2e3538}time{color:#a4aaa2}}
        </style>
      </head>
      <body>
        <main>
          <h1><xsl:value-of select="title"/></h1>
          <div><xsl:value-of select="description"/></div>
          <div class="hint">
            <xsl:choose>
              <xsl:when test="$ar">هذه صفحة تغذية RSS. انسخ الرابط أدناه والصقه في قارئ تغذيات (مثل Feedly أو Inoreader) لتصلك التغييرات الجديدة تلقائيًا.</xsl:when>
              <xsl:otherwise>This is an RSS feed. Copy the address below into a feed reader (such as Feedly or Inoreader) to get new changes automatically.</xsl:otherwise>
            </xsl:choose>
            <code><xsl:value-of select="atom:link/@href"/></code>
          </div>
          <xsl:for-each select="item">
            <article>
              <h2><a><xsl:attribute name="href"><xsl:value-of select="link"/></xsl:attribute><xsl:value-of select="title"/></a></h2>
              <time><xsl:value-of select="substring(pubDate,1,16)"/></time>
              <p><xsl:value-of select="description"/></p>
            </article>
          </xsl:for-each>
        </main>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>
