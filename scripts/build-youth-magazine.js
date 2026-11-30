const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const chapters = JSON.parse(fs.readFileSync(path.join(__dirname, 'youth-magazine-stories.json'), 'utf8'));
const out = path.join(root, 'tmp', 'pdfs', 'youth-magazine-v2');
fs.mkdirSync(out, { recursive: true });

const esc = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
function storyPhoto(id) {
  const name = `story-${String(id + 1).padStart(2, '0')}.jpg`;
  return path.relative(out, path.join(root, 'assets', 'portfolio', 'youth-magazine-photo', name)).replace(/\\/g, '/');
}
function portfolioAsset(name) {
  return path.relative(out, path.join(root, 'assets', 'portfolio', name)).replace(/\\/g, '/');
}

function page(type, body, number) {
  return `<section class="sheet ${type}">${body}<div class="folio"><span>SYDM STUDIO / YOUTH MAGAZINE</span><span>${String(number).padStart(2,'0')}</span></div></section>`;
}

const html = [];
let n = 0;
html.push(page('cover', `<div class="cover-art"><img src="${portfolioAsset('magazine-reader-front-cover.jpg')}" alt="서울의 저녁 풍경을 바라보는 청년"></div><div class="cover-content"><div class="cover-top">SYDM STUDIO <span>ISSUE 01 / EDITORIAL PROPOSAL</span></div><div class="cover-mid"><div class="overline">YOUTH · WORK · VALUES</div><h1>일의 모양,<br><em>삶의 방향</em></h1><p>청년의 진로와 노동을<br>한 가지 답으로 묶지 않는 이야기</p></div><div class="cover-bottom">2030의 선택을 듣고 기록하는 매거진 <span>2026</span></div></div>`, ++n));
html.push(page('editorial', `<div class="eyebrow">EDITOR'S NOTE / 취재를 시작하며</div><div class="editorial-layout"><div><h2>정답 대신<br><em>질문을 남기는 책</em></h2><div class="rule"></div><p>직업을 고르는 일은 하나의 정답을 찾는 일이 아닙니다. 월세를 내야 하는 오늘, 돌봐야 할 가족, 몸이 견딜 수 있는 속도와 앞으로 배우고 싶은 기술이 함께 놓입니다.</p><p>SYDM은 2030 청년들을 직접 만나 진로와 직업, 근로의 선택 뒤에 있는 구체적인 삶을 듣고자 합니다. 이 호는 그 인터뷰를 통해 어떤 질문을 던지고 어떤 이야기를 매거진으로 써 내려갈지 보여주는 <strong>편집 기획 시안</strong>입니다.</p><p>이어지는 지면은 인터뷰에서 살펴볼 수 있는 24가지 주제와 이야기의 흐름을 제안합니다. 실제 취재를 통해 각 장면과 문장은 다시 채워질 예정입니다.</p><p class="editorial-disclosure">본문 사진은 취재 현장의 기록이 아닌 지면 연출 이미지입니다.</p><div class="editorial-note">좋은 질문은 삶의 조건을 함께 묻습니다.<br>우리는 선택의 결과보다 그 선택이 가능했던 하루에 귀 기울입니다.</div></div><div class="editorial-visual"><div class="visual-window"><img src="${portfolioAsset('magazine-reader-interview.jpg')}" alt="청년의 이야기에 귀 기울이는 인물 사진"></div><small>FIG. 01 — 질문이 시작되는 장면</small></div></div>`, ++n));
html.push(page('contents', `<img class="contents-photo" src="${portfolioAsset('magazine-reader-cover.jpg')}" alt="도시를 바라보는 청년"><div class="eyebrow">CONTENTS / 여섯 개의 질문</div><h2>스물네 개의<br><em>다른 선택</em></h2><p class="contents-lede">안정과 열정 사이만이 아닙니다. 돈, 장소, 관계, 몸, 기술과 시간을 선택의 조건으로 놓고 읽어보세요.</p><div class="toc">${chapters.map((c,i)=>`<div class="toc-row"><span>0${i+1}</span><strong>${esc(c.title)}</strong><small>${esc(c.kicker)}</small></div>`).join('')}</div><div class="contents-bottom">PART ONE — STARTING <span>PART SIX — FUTURE</span></div>`, ++n));

chapters.forEach((chapter, ci) => {
  const chapterImg = portfolioAsset(`youth-magazine-photo/chapter-${String(ci+1).padStart(2,'0')}.jpg`);
  html.push(page('chapter', `<div class="chapter-photo"><img src="${esc(chapterImg)}" alt=""></div><div class="chapter-panel"><div class="eyebrow">CHAPTER 0${ci+1} / ${esc(chapter.kicker)}</div><h2>${esc(chapter.title)}</h2><p>${esc(chapter.intro)}</p><div class="chapter-list">${chapter.stories.map((s,i)=>`<div><span>${String(i+1).padStart(2,'0')}</span>${esc(s.title)}</div>`).join('')}</div></div>`, ++n));
  chapter.stories.forEach((story, si) => {
    const id = ci * 4 + si;
    const visual = storyPhoto(id);
    const subject = story.who.split('·').slice(1).join('·').trim() || story.who;
    html.push(page('story', `<div class="story-head"><div class="story-number">${String(id+1).padStart(2,'0')} <span>/ 24</span></div><div class="eyebrow">INTERVIEW THEME · ${esc(chapter.kicker)}</div><h2>${esc(story.title)}</h2><div class="story-sub">${esc(subject)}</div></div><div class="story-image"><img src="${visual}" alt="${esc(story.title)} 주제의 연출 사진"><span>EDITORIAL IMAGE / ${String(id+1).padStart(2,'0')}</span></div><div class="story-body"><div class="story-columns">${story.paragraphs.map(p=>`<p>${esc(p)}</p>`).join('')}</div><div class="story-question"><b>인터뷰에서 남길 질문</b><span>${esc(story.question)}</span></div></div>`, ++n));
  });
});

html.push(page('afterword', `<div class="eyebrow">AFTERWORD / 다음 인터뷰를 기다리며</div><h2>좋은 선택은<br><em>오래 수정할 수 있는 선택</em></h2><div class="rule"></div><div class="after-columns"><p>이 기획에 담긴 스물네 가지 주제에 한 줄짜리 교훈은 없습니다. 누구는 안정 때문에 떠나고 누구는 안정 때문에 남습니다. 같은 방향의 화살표도 출발점이 다르면 의미가 달라집니다.</p><p>실제 인터뷰에서는 연봉표 옆에 생활의 표를 함께 펼쳐보려 합니다. 통근 시간, 회복할 수 있는 밤, 함께 사는 사람, 몸의 신호, 앞으로 배우고 싶은 기술을 나란히 묻겠습니다.</p></div><blockquote>“내가 견딜 수 있는 하루와<br>계속 살아보고 싶은 내일은<br>같은 방향을 보고 있는가?”</blockquote><p class="after-note">이 지면은 청년의 답을 미리 정하는 대신, 그 답이 만들어지는 과정을 자세히 듣기 위한 출발점입니다.</p>`, ++n));
html.push(page('back', `<div class="back-art"><img src="${portfolioAsset('magazine-reader-back-cover.jpg')}" alt="서울의 밤 산책길을 걷는 청년"></div><div class="back-content"><div class="eyebrow">SYDM STUDIO / ISSUE 01</div><h2>다음 장면은<br>당신의 차례입니다.</h2><p>청년의 일은 직함 하나로 설명되지 않습니다.<br>시작하고, 멈추고, 바꾸고, 돌보는 모든 시간이 삶의 방향을 만듭니다.</p><div class="back-foot">일의 모양, 삶의 방향 <span>2030 청년 인터뷰 매거진 기획</span></div></div>`, ++n));

const css = `
@page { size:A4; margin:0; }
* { box-sizing:border-box; }
html,body { margin:0; padding:0; font-family:"Malgun Gothic","Apple SD Gothic Neo",Arial,sans-serif; color:#1a241d; -webkit-print-color-adjust:exact!important; print-color-adjust:exact!important; }
body { background:#ddd; }
.sheet { width:210mm; height:297mm; position:relative; overflow:hidden; page-break-after:always; break-after:page; background:#f7f5ec; }
.sheet:last-child { page-break-after:auto; break-after:auto; }
.paper-grain { position:absolute; inset:0; pointer-events:none; z-index:1; opacity:.3; background-image:repeating-linear-gradient(0deg,#a99d7e0c 0px,#fff0 2px,#a99d7e07 4px),radial-gradient(circle at 5% 12%,#b2a48422 0 1px,transparent 2px),radial-gradient(circle at 38% 67%,#8177591c 0 1px,transparent 2px); background-size:auto,11px 11px,17px 17px; }
.folio { position:absolute; left:38px; right:38px; bottom:25px; display:flex; justify-content:space-between; padding-top:9px; border-top:1px solid #91a08d; color:#687669; font-size:9px; font-weight:700; letter-spacing:.13em; z-index:3; }
.cover,.back { background:#14221a; color:#f7f8f1; }
.cover .folio,.back .folio { color:#c8d8c2; border-color:#768b74; }
.cover-art,.back-art { position:absolute; inset:0; overflow:hidden; background:radial-gradient(circle at 68% 43%,#4a6d40 0,#172b1e 43%,#0f1d15 85%); }
.cover-art:before { content:""; position:absolute; inset:-90px -190px auto auto; width:590px; height:970px; border:2px solid #b2d77799; border-radius:50%; transform:rotate(-26deg); box-shadow:0 0 0 65px #88bb5933,0 0 0 136px #a6c96a18; }
.cover-art:after { content:""; position:absolute; top:295px; right:-35px; width:390px; height:480px; background:linear-gradient(142deg,#cce6a944,#93ba63aa,#e7f3db11); clip-path:polygon(0 0,100% 19%,61% 100%,22% 74%); filter:blur(2px); }
.orbit { position:absolute; border:1px solid #b9dc92a0; border-radius:50%; transform:rotate(-26deg); }
.orbit-a { width:510px;height:850px;top:185px;left:320px; }.orbit-b { width:420px;height:740px;top:225px;left:370px; }
.cover-disc { position:absolute;width:440px;height:440px;border-radius:50%;right:-100px;top:280px;background:radial-gradient(circle,#d1e9b9a8 0,#89b27675 25%,transparent 69%); }
.cover-line { position:absolute;left:-120px;right:-100px;top:770px;height:3px;background:#bedc8c;transform:rotate(-12deg);box-shadow:0 28px 35px #a7d378; }
.cover-content { position:relative;z-index:2;height:100%;padding:62px 56px 65px;display:flex;flex-direction:column;justify-content:space-between; }
.cover-top,.cover-bottom { display:flex;justify-content:space-between;gap:20px;font-size:12px;font-weight:800;letter-spacing:.13em; }
.cover-top span { font-size:9px;color:#c5dabb; }.cover-mid { padding-bottom:105px; }
.overline,.eyebrow { color:#5e9657;letter-spacing:.22em;font-size:10px;font-weight:800; }
.cover .overline { color:#bde19c; }.cover h1 { margin:24px 0 24px;font-size:68px;line-height:1.12;letter-spacing:-.08em; }.cover h1 em,.editorial h2 em,.contents h2 em,.afterword h2 em { color:#90c775;font-style:normal; }
.cover p {font-size:18px;line-height:1.7;color:#e2eee0;}.cover-bottom { border-top:1px solid #afc9a3;padding-top:17px;letter-spacing:0; }
.editorial,.contents,.afterword { padding:76px 54px 58px; }
h2 { font-size:44px;line-height:1.23;letter-spacing:-.065em;margin:27px 0 24px; }
.editorial-layout { display:grid;grid-template-columns:1.3fr .7fr;gap:30px;align-items:start; }.editorial p { font-size:15px;line-height:1.85;margin:0 0 18px; }.editorial h2 { margin-top:45px; }.rule {height:2px;background:#66a15f;width:65px;margin:30px 0;}
.editorial-note { margin-top:28px;padding:18px 20px;background:#e5eee0;border-left:4px solid #5e9657;font-size:14px;line-height:1.65;font-weight:700; }
.editorial-visual { padding-top:114px; }.visual-window {height:480px;border-radius:210px 210px 8px 8px;overflow:hidden;position:relative;background:linear-gradient(#cbd9cb,#e5e6d5 48%,#658077 49%,#304c41 90%);}.visual-sun {position:absolute;top:65px;right:35px;width:135px;height:135px;border-radius:50%;background:#eff1d4;box-shadow:0 0 45px #fff9;}.visual-city {position:absolute;bottom:0;left:0;right:0;height:245px;background:repeating-linear-gradient(90deg,#283f37 0 31px,#799089 32px 34px,#263c35 35px 60px);clip-path:polygon(0 30%,16% 30%,16% 5%,39% 5%,39% 46%,54% 46%,54% 20%,75% 20%,75% 0,100% 0,100% 100%,0 100%);}.visual-person {position:absolute;bottom:0;left:77px;width:110px;height:220px;border-radius:70px 70px 0 0;background:#1e3029;}.visual-person:before{content:"";position:absolute;top:-75px;left:22px;width:70px;height:85px;border-radius:50%;background:#1e3029}.editorial-visual small {display:block;margin-top:13px;color:#657468;font-size:10px;letter-spacing:.1em;}
.contents h2 { font-size:55px;margin-top:42px; }.contents-lede {font-size:17px;line-height:1.8;max-width:560px;}.toc { margin-top:65px; }.toc-row {display:grid;grid-template-columns:63px 1fr 90px;align-items:center;border-top:1px solid #b3c2af;padding:22px 5px;font-size:20px;}.toc-row span {color:#67a161;font-weight:800;}.toc-row small{font-size:10px;letter-spacing:.1em;color:#607461;text-align:right;}.toc-row:last-child{border-bottom:1px solid #b3c2af;}.contents-bottom {display:flex;justify-content:space-between;margin-top:80px;font-size:11px;color:#5a795b;letter-spacing:.13em;}
.chapter { display:grid;grid-template-rows:440px 1fr; }.chapter-photo {height:440px;overflow:hidden;}.chapter-photo img {width:100%;height:100%;object-fit:cover;display:block;filter:saturate(.75);}.chapter-panel {padding:53px 56px 80px;}.chapter-panel h2 {font-size:49px;margin:18px 0;}.chapter-panel>p {font-size:16px;line-height:1.75;max-width:620px;}.chapter-list {margin-top:30px;display:grid;grid-template-columns:1fr 1fr;gap:14px 22px;}.chapter-list div{border-top:1px solid #a9bca5;padding-top:11px;font-size:12px;font-weight:700;}.chapter-list span{color:#5f9a59;margin-right:10px;}
.story {padding:48px 50px 70px;}.story-head {position:relative;min-height:127px;}.story-number{position:absolute;right:0;top:-4px;font-size:34px;color:#68a15f;font-weight:800;}.story-number span{font-size:10px;color:#869585;}.story-head h2 {font-size:34px;line-height:1.2;margin:16px 0 5px;max-width:570px;}.story-sub{font-size:12px;color:#69806c;}.story-image{height:460px;overflow:hidden;position:relative;border-radius:3px;}.story-image img{width:100%;height:100%;object-fit:cover;display:block;}.story-image span{position:absolute;left:17px;bottom:14px;font-size:9px;color:#35503b;background:#f8f7ebd9;padding:5px 8px;letter-spacing:.15em;}.story-body{padding-top:24px;}.story-columns{columns:2;column-gap:28px;column-rule:1px solid #d3d9cb;}.story-columns p{font-size:13.2px;line-height:1.72;margin:0 0 12px;break-inside:avoid;}.story-question{display:flex;gap:14px;align-items:baseline;margin-top:20px;padding:14px 16px;background:#e7efe1;font-size:12px;line-height:1.5;}.story-question b{white-space:nowrap;color:#527c50;}
.afterword h2{font-size:46px;margin-top:65px;}.after-columns{display:grid;grid-template-columns:1fr 1fr;gap:32px;margin-top:50px;}.after-columns p{font-size:16px;line-height:1.85;}.afterword blockquote{margin:65px 0 32px;padding-left:25px;border-left:5px solid #6d9d61;font-size:26px;line-height:1.6;font-weight:800;}.after-note{font-size:14px;color:#576a59;line-height:1.8;}.back-art span{position:absolute;border:1px solid #a4cb86;border-radius:50%;width:600px;height:600px;right:-290px;top:80px;box-shadow:0 0 0 48px #8dbb5f25,0 0 0 116px #c5eab30e;}.back-art span:nth-child(2){width:330px;height:330px;left:-160px;top:570px;}.back-art span:nth-child(3){width:200px;height:200px;right:210px;top:600px;}.back-content{position:relative;z-index:2;padding:80px 60px;height:100%;display:flex;flex-direction:column;justify-content:center;}.back-content .eyebrow{color:#b8d99b;}.back-content h2{font-size:58px;margin:35px 0;}.back-content p{font-size:18px;line-height:1.8;color:#dce9d9;}.back-foot{margin-top:180px;border-top:1px solid #9dbf8a;padding-top:15px;display:flex;justify-content:space-between;font-size:12px;}
.cover-art img,.back-art img {width:100%;height:100%;object-fit:cover;display:block;}
.cover-art img {object-position:54% center;}
.cover-art:before {inset:0;width:auto;height:auto;border:0;border-radius:0;transform:none;box-shadow:none;background:linear-gradient(90deg,#0d1b16e8 0%,#0d1b16ae 48%,#0d1b163b 100%);z-index:1;}
.cover-art:after {display:none;}
.back-art img {object-position:center 58%;}
.back-art:after {content:"";position:absolute;inset:0;background:linear-gradient(90deg,#101e1bdf 0%,#101e1b9c 57%,#101e1b40 100%);}
.editorial-disclosure {font-size:11px!important;color:#698071;}
.visual-window {background:#e2e9de;}
.visual-window img {width:100%;height:100%;object-fit:cover;object-position:center;display:block;}
.contents-photo {position:absolute;top:80px;right:55px;width:210px;height:225px;object-fit:cover;border-radius:110px 110px 7px 7px;filter:saturate(.82);}
.contents-lede {max-width:455px;}
.sheet:not(.cover):not(.back) {background-image:url("${portfolioAsset('youth-magazine-photo/paper-texture.jpg')}");background-repeat:repeat;background-size:128px 128px;}
`;

const document = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>일의 모양, 삶의 방향 | SYDM 청년 인터뷰 매거진 기획</title><style>${css}</style></head><body>${html.join('')}</body></html>`;
const output = path.join(out, 'magazine.html');
fs.writeFileSync(output, document);
console.log(JSON.stringify({pages:n, html:output, photoCount:24}));
