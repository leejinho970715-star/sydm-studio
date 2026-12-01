"""Build SYDM's 2030 culture-life editorial magazine concept PDF."""

import json
import shutil
from html import escape
from pathlib import Path

from PIL import Image
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas
from reportlab.platypus import Paragraph


ROOT = Path(__file__).resolve().parents[1]
DATA = json.loads((ROOT / "scripts" / "youth-culture-stories.json").read_text(encoding="utf-8"))
PHOTOS = ROOT / "assets" / "portfolio" / "youth-culture-photo"
OUTPUT = ROOT / "output" / "pdf" / "SYDM_청년_문화생활_매거진.pdf"
SITE_PDF = ROOT / "assets" / "portfolio" / "sydm-youth-culture-magazine.pdf"
OUTPUT.parent.mkdir(parents=True, exist_ok=True)

FONT_DIR = Path("C:/Windows/Fonts")
pdfmetrics.registerFont(TTFont("Malgun", str(FONT_DIR / "malgun.ttf")))
pdfmetrics.registerFont(TTFont("MalgunBold", str(FONT_DIR / "malgunbd.ttf")))

W, H = A4
DARK = colors.HexColor("#142019")
GREEN = colors.HexColor("#4a8b4b")
LIME = colors.HexColor("#b6da8d")
PAPER = colors.HexColor("#f6f6f0")
MUTED = colors.HexColor("#526459")
HAIR = colors.HexColor("#cbd6c8")

styles = {
    "body": ParagraphStyle("body", fontName="Malgun", fontSize=10.8, leading=17.8, textColor=DARK, wordWrap="CJK"),
    "body_small": ParagraphStyle("body-small", fontName="Malgun", fontSize=10.1, leading=16.2, textColor=DARK, wordWrap="CJK"),
    "intro": ParagraphStyle("intro", fontName="Malgun", fontSize=15.5, leading=25.5, textColor=DARK, wordWrap="CJK"),
    "lede": ParagraphStyle("lede", fontName="Malgun", fontSize=12.2, leading=19.5, textColor=MUTED, wordWrap="CJK"),
    "note": ParagraphStyle("note", fontName="Malgun", fontSize=10, leading=16.5, textColor=MUTED, wordWrap="CJK"),
    "question": ParagraphStyle("question", fontName="MalgunBold", fontSize=13, leading=21, textColor=DARK, wordWrap="CJK"),
    "white_body": ParagraphStyle("white-body", fontName="Malgun", fontSize=11, leading=17.5, textColor=colors.white, wordWrap="CJK"),
}


def text(c, value, x, y, size=12, font="Malgun", color=DARK):
    c.setFillColor(color)
    c.setFont(font, size)
    c.drawString(x, y, value)


def fitted_text(c, value, x, y, max_width, size=25, min_size=17.5, font="MalgunBold"):
    while pdfmetrics.stringWidth(value, font, size) > max_width and size > min_size:
        size -= .5
    if pdfmetrics.stringWidth(value, font, size) > max_width:
        raise ValueError(f"Title too wide: {value}")
    text(c, value, x, y, size, font)


def paragraph(c, value, x, top, width, style="body"):
    p = Paragraph(escape(value), styles[style])
    _, height = p.wrap(width, H)
    p.drawOn(c, x, top - height)
    return top - height


def page_base(c, page_number, section="SYDM STUDIO / CULTURE ISSUE 02"):
    c.setFillColor(PAPER)
    c.rect(0, 0, W, H, stroke=0, fill=1)
    c.drawImage(str(PHOTOS / "paper.jpg"), 0, 0, width=W, height=H)
    c.setStrokeColor(HAIR)
    c.setLineWidth(.8)
    c.line(40, 48, W - 40, 48)
    text(c, section, 40, 31, 8.2, "MalgunBold", MUTED)
    text(c, f"{page_number:02d}", W - 58, 31, 9, "MalgunBold", GREEN)


def image_cover(c, name, darken=.48):
    path = PHOTOS / name
    with Image.open(path) as im:
        iw, ih = im.size
    ratio = max(W / iw, H / ih)
    dw, dh = iw * ratio, ih * ratio
    c.drawImage(ImageReader(str(path)), (W - dw) / 2, (H - dh) / 2, dw, dh)
    c.saveState()
    c.setFillColor(colors.HexColor("#07120c"))
    c.setFillAlpha(darken)
    c.rect(0, 0, W, H, fill=1, stroke=0)
    c.restoreState()


def image_contain(c, path, x, y, w, h):
    with Image.open(path) as im:
        iw, ih = im.size
    ratio = min(w / iw, h / ih)
    dw, dh = iw * ratio, ih * ratio
    c.drawImage(ImageReader(str(path)), x + (w - dw) / 2, y + (h - dh) / 2, dw, dh)


def draw_cover(c):
    image_cover(c, "cover.jpg", .53)
    text(c, "SYDM STUDIO", 44, H - 67, 15, "MalgunBold", LIME)
    text(c, "YOUTH CULTURE / ISSUE 02", 44, H - 91, 9, "MalgunBold", colors.white)
    c.setStrokeColor(LIME)
    c.setLineWidth(3)
    c.line(44, 493, 135, 493)
    text(c, "놀러 가는 이유,", 42, 407, 42, "MalgunBold", colors.white)
    text(c, "남는 장면", 42, 345, 53, "MalgunBold", LIME)
    text(c, "2030 청년의 문화생활을 따라가는", 44, 300, 15, "Malgun", colors.white)
    text(c, "스물네 가지 질문", 44, 275, 15, "Malgun", colors.white)
    c.setStrokeColor(colors.HexColor("#c5d8be"))
    c.line(44, 82, W - 44, 82)
    text(c, "SYDM 2030 MAGAZINE", 44, 59, 9, "MalgunBold", colors.white)
    text(c, "2026 / EDITORIAL CONCEPT", W - 220, 59, 9, "Malgun", colors.white)
    c.showPage()


def draw_editorial(c, page_number):
    page_base(c, page_number)
    text(c, "EDITOR'S NOTE", 42, 777, 11, "MalgunBold", GREEN)
    text(c, "우리는 왜", 42, 703, 38, "MalgunBold")
    text(c, "놀러 가는가", 42, 648, 48, "MalgunBold")
    c.setFillColor(GREEN)
    c.rect(42, 616, 72, 4, fill=1, stroke=0)
    y = 577
    for p in [
        "문화생활은 일정표의 빈칸을 채우는 활동이 아닙니다. 어떤 날에는 한 편의 영화를 혼자 보기 위해, 어떤 날에는 처음 만난 사람과 책 한 권을 두고 말하기 위해 집을 나섭니다. 같은 공연을 봐도 기대한 것과 실제로 얻은 것은 다를 수 있습니다.",
        "SYDM은 2030 청년들이 무엇을 즐기는지뿐 아니라 왜 그 활동을 선택했는지, 돈과 시간을 어떻게 마련했는지, 귀가한 뒤 무엇이 남았는지를 묻고 싶습니다. 관람하는 사람, 직접 만드는 사람, 함께 누리기 어려운 사람의 조건도 나란히 놓겠습니다.",
        "이 호는 실제 인터뷰를 진행하기 전, 취재 질문과 지면의 방향을 구체화한 편집 시안입니다. 이어지는 장면은 주제별로 탐색할 수 있는 상황을 구성한 것이며, 특정 인물의 인터뷰나 실제 발언을 옮긴 것은 아닙니다. 현장 취재가 진행되면 각자의 이름과 목소리로 다시 채워질 예정입니다.",
    ]:
        y = paragraph(c, p, 43, y, W - 86, "intro") - 30
    if y < 130:
        raise ValueError(f"Editorial text overflow: {y}")
    c.setFillColor(colors.HexColor("#e5eee1"))
    c.roundRect(42, 90, W - 84, 55, 10, fill=1, stroke=0)
    text(c, "좋아하는 것을 묻는 일은, 살아가는 방식을 묻는 일이다.", 60, 111, 13, "MalgunBold", GREEN)
    c.showPage()


def draw_contents(c, page_number):
    page_base(c, page_number)
    image_contain(c, PHOTOS / "toc.jpg", 412, 605, 140, 175)
    text(c, "CONTENTS", 42, 780, 11, "MalgunBold", GREEN)
    text(c, "여섯 가지 길,", 42, 706, 39, "MalgunBold")
    text(c, "스물네 가지 장면", 42, 651, 43, "MalgunBold")
    y = 575
    for ci, chapter in enumerate(DATA["chapters"], 1):
        c.setStrokeColor(HAIR)
        c.line(44, y + 18, W - 44, y + 18)
        text(c, f"{ci:02d}", 44, y - 11, 15, "MalgunBold", GREEN)
        text(c, chapter["title"], 94, y - 11, 18, "MalgunBold")
        text(c, chapter["kicker"], W - 160, y - 8, 9, "MalgunBold", MUTED)
        y -= 73
    paragraph(c, "전시와 공연부터 직접 만드는 활동, 동네와 관계, 문화에 접근할 수 있는 조건까지. 각 장의 네 가지 사례를 통해 ‘무엇을 했나’ 다음의 질문을 읽습니다.", 44, 150, W - 88, "note")
    c.showPage()


def draw_data(c, page_number):
    page_base(c, page_number)
    text(c, "CONTEXT / 2025 SOCIAL SURVEY", 42, 777, 10, "MalgunBold", GREEN)
    text(c, "데이터가 가리키는", 42, 704, 35, "MalgunBold")
    text(c, "다음 질문", 42, 654, 46, "MalgunBold")
    c.setFillColor(DARK)
    c.roundRect(42, 387, W - 84, 199, 13, fill=1, stroke=0)
    text(c, "57.7%", 66, 490, 48, "MalgunBold", LIME)
    paragraph(c, "2025년 사회조사에서 지난 1년 동안 문화예술·스포츠를 현장에서 관람한 경험이 있다고 답한 13세 이상 인구의 비율", 67, 465, W - 150, "white_body")
    text(c, "8.6회", 66, 332, 35, "MalgunBold", GREEN)
    paragraph(c, "같은 조사에서 20대 관람자의 연평균 관람 횟수. 숫자는 ‘왜 갔는가’와 ‘무엇이 남았는가’까지 말해주지는 않습니다.", 67, 310, W - 135, "body")
    paragraph(c, "조사는 현재 주로 하는 여가로 동영상 시청과 휴식을, 앞으로 하고 싶은 여가로 관광과 취미·자기개발을 꼽았습니다. 문화생활의 선택 앞에는 욕구뿐 아니라 시간, 비용, 거리, 함께할 사람이라는 조건도 놓여 있습니다.", 43, 191, W - 86, "body")
    text(c, "자료: 국가데이터처, 2025년 사회조사 결과", 43, 82, 8.7, "Malgun", MUTED)
    c.showPage()


def draw_chapter(c, page_number, ci, chapter):
    page_base(c, page_number, f"SYDM STUDIO / CHAPTER {ci:02d}")
    text(c, f"CHAPTER {ci:02d}  /  {chapter['kicker']}", 45, 771, 11, "MalgunBold", GREEN)
    text(c, f"{ci:02d}", 34, 542, 170, "MalgunBold", colors.HexColor("#dce7d5"))
    text(c, chapter["title"], 45, 485, 31, "MalgunBold", DARK)
    c.setFillColor(GREEN)
    c.rect(45, 454, 74, 4, stroke=0, fill=1)
    y = paragraph(c, chapter["intro"], 45, 417, W - 90, "intro")
    if y < 286:
        raise ValueError(f"Chapter {ci} text overflow")
    start = (ci - 1) * 4
    for j, story in enumerate(chapter["stories"]):
        yy = 244 - j * 43
        c.setStrokeColor(HAIR)
        c.line(45, yy + 16, W - 45, yy + 16)
        text(c, f"{start + j + 1:02d}", 46, yy - 5, 11, "MalgunBold", GREEN)
        text(c, story["title"], 85, yy - 5, 12, "MalgunBold", DARK)
    c.showPage()


def draw_story(c, page_number, ci, si, story, story_number):
    page_base(c, page_number, f"SYDM STUDIO / {DATA['chapters'][ci]['kicker']}")
    text(c, f"SCENE {story_number:02d} / 24", 41, 781, 10, "MalgunBold", GREEN)
    text(c, story["type"], W - 198, 781, 9.5, "MalgunBold", MUTED)
    fitted_text(c, story["title"], 40, 735, W - 80)
    lede_bottom = paragraph(c, story["lede"], 42, 711, W - 84, "lede")
    if lede_bottom < 655:
        raise ValueError(f"Story {story_number} lede too long")

    # The 4:5 image is shown at its natural ratio, without cutting faces or objects.
    photo = PHOTOS / f"story-{story_number:02d}.jpg"
    image_contain(c, photo, 42, 323, 247, 309)
    c.setFillColor(GREEN)
    c.rect(42, 302, 247, 3, stroke=0, fill=1)
    text(c, f"CULTURE SCENE  {story_number:02d}", 42, 285, 8.3, "MalgunBold", MUTED)

    y = 628
    for heading, field in [("왜 시작하나", "want"), ("무엇이 남나", "gain")]:
        text(c, heading, 313, y, 11, "MalgunBold", GREEN)
        y = paragraph(c, story[field], 313, y - 13, W - 355, "body_small") - 17
    if y < 290:
        raise ValueError(f"Story {story_number} right column overflow: {y}")

    c.setStrokeColor(HAIR)
    c.line(42, 265, W - 42, 265)
    text(c, "계속하려면", 42, 245, 10.5, "MalgunBold", GREEN)
    reality_bottom = paragraph(c, story["reality"], 42, 234, W - 84, "body_small")
    if reality_bottom < 159:
        raise ValueError(f"Story {story_number} lower text overflow: {reality_bottom}")

    c.setFillColor(colors.HexColor("#e4eee0"))
    c.roundRect(42, 72, W - 84, 67, 9, stroke=0, fill=1)
    text(c, "INTERVIEW QUESTION", 57, 118, 8.5, "MalgunBold", GREEN)
    q_bottom = paragraph(c, story["question"], 57, 109, W - 114, "question")
    if q_bottom < 77:
        raise ValueError(f"Story {story_number} question overflow")
    c.showPage()


def draw_afterword(c, page_number):
    page_base(c, page_number)
    text(c, "AFTERWORD", 42, 776, 11, "MalgunBold", GREEN)
    text(c, "문화생활의 끝은", 42, 699, 35, "MalgunBold")
    text(c, "집에 도착한 뒤", 42, 643, 46, "MalgunBold")
    y = 583
    for p in [
        "문화생활은 티켓을 사는 순간에 시작되지 않고, 후기를 올리는 순간에 끝나지도 않습니다. 무엇을 기대했는지, 실제로 어떤 감정과 관계가 남았는지, 다음에는 같은 활동을 다시 선택할 수 있는지가 한 경험의 길이를 정합니다.",
        "누군가에게 전시는 생각을 혼자 정리하는 시간이고, 다른 누군가에게는 부모와 처음 길게 이야기한 자리입니다. 게임은 도피일 수도 있지만 함께 문제를 푼 기억일 수도 있습니다. 같은 활동을 한 줄의 취향으로 분류하기 어려운 이유입니다.",
        "SYDM은 이후 실제 청년들의 인터뷰를 통해 이 질문들에 각자의 구체적인 대답을 싣고자 합니다. 왜 하고 싶었는지, 무엇을 얻었는지뿐 아니라 계속하기 어려웠던 조건도 함께 기록하겠습니다. 좋은 문화의 장면은 더 많은 사람이 다시 들어올 수 있어야 하니까요.",
    ]:
        y = paragraph(c, p, 43, y, W - 86, "intro") - 28
    if y < 133:
        raise ValueError("Afterword overflow")
    c.setFillColor(GREEN)
    c.roundRect(42, 86, W - 84, 50, 9, stroke=0, fill=1)
    text(c, "어떤 장면이 당신의 하루에 오래 남았나요?", 58, 104, 13, "MalgunBold", colors.white)
    c.showPage()


def draw_sources(c, page_number):
    page_base(c, page_number)
    text(c, "RESEARCH NOTES", 42, 774, 11, "MalgunBold", GREEN)
    text(c, "읽는 방법과", 42, 704, 37, "MalgunBold")
    text(c, "자료 출처", 42, 652, 45, "MalgunBold")
    y = 581
    for heading, body in [
        ("이 지면의 성격", "본지는 2030 청년 문화생활 인터뷰를 위한 편집 기획 시안입니다. 24개 장면은 실제 인터뷰의 발언을 인용한 것이 아닙니다. 실사형 이미지는 지면 연출을 위해 생성한 이미지이며, 등장인물은 실제 취재 대상자가 아닙니다."),
        ("취재에서 확인할 것", "참여자가 원하는 경험과 실제로 얻은 경험을 구분해 묻습니다. 돈과 시간, 이동 거리, 동행 여부, 접근성 같은 조건을 함께 듣고, 활동을 계속할 수 있었는지까지 확인합니다."),
        ("통계 자료", "국가데이터처, 「2025년 사회조사 결과(복지·사회참여·여가·소득과 소비·노동)」, 2025.11.11. 문화예술·스포츠 관람과 여가활동에 관한 수치는 해당 조사에 근거했습니다."),
        ("참고 자료", "문화체육관광부, 「2025 국민문화예술활동조사」, 2026.10.08. 문화예술 관람과 참여의 다양한 형태를 살펴보기 위한 참고 자료입니다."),
    ]:
        text(c, heading, 43, y, 13, "MalgunBold", GREEN)
        y = paragraph(c, body, 43, y - 15, W - 86, "body") - 32
    if y < 130:
        raise ValueError("Sources overflow")
    links = [
        ("국가데이터처 사회조사 원문", "https://www.kostat.go.kr/board.es?act=view&bid=219&list_no=439196&mid=a10301060100"),
        ("문화체육관광부 문화예술활동조사", "https://www.mcst.go.kr/site/s_policy/dept/deptView.jsp?pDataCD=0417000000&pSeq=2205"),
    ]
    yy = 91
    for label, url in links:
        text(c, label + " ↗", 43, yy, 9.5, "MalgunBold", GREEN)
        c.linkURL(url, (43, yy - 4, 300, yy + 13), relative=0)
        yy -= 20
    c.showPage()


def draw_back(c):
    image_cover(c, "back.jpg", .61)
    text(c, "SYDM STUDIO", 42, H - 65, 15, "MalgunBold", LIME)
    text(c, "다음 장면을", 42, 374, 44, "MalgunBold", colors.white)
    text(c, "같이 만들자", 42, 312, 52, "MalgunBold", LIME)
    text(c, "보고, 만들고, 나누고, 돌아오는 시간.", 44, 252, 14, "Malgun", colors.white)
    text(c, "청년의 문화생활은 그렇게 이어집니다.", 44, 227, 14, "Malgun", colors.white)
    c.setStrokeColor(LIME)
    c.line(42, 81, W - 42, 81)
    text(c, "놀러 가는 이유, 남는 장면", 42, 56, 9.5, "MalgunBold", colors.white)
    c.showPage()


def main():
    c = canvas.Canvas(str(OUTPUT), pagesize=A4, pageCompression=1)
    c.setTitle("놀러 가는 이유, 남는 장면 | SYDM 2030 청년 문화생활 매거진")
    c.setAuthor("SYDM STUDIO")
    n = 0
    draw_cover(c); n += 1
    draw_editorial(c, n + 1); n += 1
    draw_contents(c, n + 1); n += 1
    draw_data(c, n + 1); n += 1
    story_number = 0
    for ci, chapter in enumerate(DATA["chapters"]):
        draw_chapter(c, n + 1, ci + 1, chapter); n += 1
        for si, story in enumerate(chapter["stories"]):
            story_number += 1
            draw_story(c, n + 1, ci, si, story, story_number); n += 1
    draw_afterword(c, n + 1); n += 1
    draw_sources(c, n + 1); n += 1
    draw_back(c); n += 1
    c.save()
    shutil.copy2(OUTPUT, SITE_PDF)
    print(json.dumps({"pages": n, "stories": story_number, "pdf": str(OUTPUT), "bytes": OUTPUT.stat().st_size}, ensure_ascii=False))


if __name__ == "__main__":
    main()
