"""将原 Markdown 生成供 Gallery.html 离线阅读的集中预览数据。

运行：python -X utf8 scripts/更新阅读数据.py
依赖：markdown-it-py（当前环境已有）；不修改任何 Markdown 或记忆文件。
"""
from pathlib import Path
from urllib.parse import unquote, urlsplit
from datetime import datetime
from zoneinfo import ZoneInfo
import hashlib
import json
import os
import re
import sys

try:
    from markdown_it import MarkdownIt
except ImportError:
    raise SystemExit('缺少 markdown-it-py，请运行 python -m pip install markdown-it-py 后重试。')

ROOT = Path(__file__).resolve().parent.parent
SKILLS = ROOT.parent
DEST = ROOT / 'assets' / '阅读数据.js'
PARSER = MarkdownIt('commonmark', {'html': False, 'breaks': False}).enable(['table', 'strikethrough'])


def walk(tokens):
    for token in tokens:
        yield token
        if token.children:
            yield from walk(token.children)


def local_file(source, href):
    if re.match(r'^(?:[a-zA-Z][a-zA-Z\d+.-]*:|//|#)', href):
        return None
    raw = unquote(urlsplit(href).path)
    if not raw:
        return None
    p = (source.parent / raw).resolve()
    return p if p.is_relative_to(SKILLS) and p.is_file() and p.suffix.lower() == '.md' else None


def render(source):
    text = source.read_text(encoding='utf-8-sig')
    # Skill 元信息不是正文；阅读时不显示 YAML 配置。
    if text.startswith('---\n'):
        text = re.sub(r'\A---\n.*?\n---\n', '', text, count=1, flags=re.S)
    tokens = PARSER.parse(text)
    headings = []
    slugs = {}
    for i, token in enumerate(tokens):
        if token.type != 'heading_open':
            continue
        inline = tokens[i + 1]
        label = ''.join(t.content for t in inline.children or [] if t.type in ('text', 'code_inline'))
        slug = re.sub(r'[^\w\- ]', '', label.lower()).replace(' ', '-')
        n = slugs.get(slug, 0)
        slugs[slug] = n + 1
        anchor = slug + ('-' + str(n) if n else '')
        token.attrSet('id', anchor)
        headings.append({'text': label, 'level': int(token.tag[1:]), 'id': anchor})
    html = PARSER.renderer.render(tokens, PARSER.options, {})
    html = re.sub(r'<li>\[([ xX])\] ', lambda m: '<li class="task-item"><input type="checkbox" disabled aria-label="检查项"' + (' checked' if m[1].lower() == 'x' else '') + '> ', html)
    return text, tokens, html, headings


def main():
    pending = sorted(ROOT.rglob('*.md'))
    seen = set()
    docs = {}
    while pending:
        source = pending.pop(0)
        if source in seen:
            continue
        seen.add(source)
        text, tokens, html, headings = render(source)
        key = os.path.relpath(source, ROOT).replace('\\', '/')
        docs[key] = {
            'title': headings[0]['text'] if headings else source.stem,
            'html': html,
            'headings': headings,
            'search': text,
            'sha256': hashlib.sha256(source.read_bytes()).hexdigest(),
        }
        for token in walk(tokens):
            if token.type == 'link_open':
                target = local_file(source, token.attrGet('href') or '')
                if target and target not in seen:
                    pending.append(target)
    payload = {'generatedAt': datetime.now(ZoneInfo('Asia/Shanghai')).isoformat(timespec='seconds'), 'documents': docs}
    encoded = json.dumps(payload, ensure_ascii=False, separators=(',', ':')).replace('\u2028', '\\u2028').replace('\u2029', '\\u2029')
    DEST.write_text('/* 自动生成；源文件修改后运行 scripts/更新阅读数据.py。 */\nwindow.UI_DESIGN_READING_DATA = ' + encoded + ';\n', encoding='utf-8')
    print(f'已同步 {len(docs)} 篇文档：{DEST}')


if __name__ == '__main__':
    main()
