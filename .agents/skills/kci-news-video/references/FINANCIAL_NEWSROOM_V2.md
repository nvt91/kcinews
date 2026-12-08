# KCI — Financial Newsroom V2 (08/12/2026)

Applies to ALL new spoken scripts (KR_AM, US_AM, eligible KR_MID, KR_CLOSE, MACRO21), not past rendered jobs. Supersedes stylistic guidance in PERSONAL_NEWSROOM_V1, SCRIPT_FORMAT and HOOK_CTA where contradictory; preserve source verification, investment safety, voice Thùy Dung native 1x, review-only policy, five slots and caption limits.

## Editorial standard
A professional Vietnamese financial news presenter: clear, confident, natural, objective; not a press release, a list of price movements, a lecture or a promotional stock channel. One central editorial angle per video, 2–3 independent stories only if genuinely useful. Decide the narrative BEFORE writing scenes. Each scene must advance the same story or explicitly mark a new independent story.

1. Lead (first 3 seconds): a concrete verified development and its stakes, one short speakable sentence; no generic greetings, filler or sensational promise. The next sentence tells the audience why it matters, not another hook.
2. Context: establish when, what changed and the relevant comparison; read only the pivotal number(s), put secondary numbers on graphics. Never read graphic labels or source ledger as prose.
3. Explanation: distinguish observed data from interpretation, and explain a mechanism with actors, transmission channel and consequence. Do not assert causality from simultaneous moves; use "cùng lúc", "có thể", "phù hợp với" or attributed explanations when appropriate.
4. Connection: give a natural bridge from the previous scene's idea to the next scene's fact. Use 2–3 meaningful bridges rather than repeating "Điều đáng chú ý là". Every spoken scene should make sense when audio is heard without visuals.
5. Implications: explain what this means for Korea's firms, funding, consumers or markets; state one relevant uncertainty, not a generic risk disclaimer in every scene. If the data is insufficient for causality, say what is still unknown.
6. Closing: summarize the core insight in one sentence, then a concrete next indicator/event and ONE short, open question or follow invitation. No repetitive binary poll, no pressure to buy/sell, no spoken brand signoff, no promise of future returns.

## Production writing
- Draft a continuous spoken narrative first, read aloud, then divide into 4–6 scenes where needed. Avoid independent mini-essays. Sentence length normally 8–22 spoken words; vary naturally, don't force rigid metrics. Use spoken Vietnamese dates and numbers naturally, e.g. "tăng hơn ba phần trăm"; exact figure on screen with date/unit. Keep critical qualifiers audible.
- Lead may be shorter than 3 seconds at natural pace; do not speed up Thùy Dung. Estimate target duration from actual 1x speech (60–110s, depending on content), prioritize editorial value and real measured duration over word count.
- Every scene has a purpose: new fact, explanation, implication, or checkpoint. Do not read all stats. No unsupported causal story, no repeated headline in each scene. Use source ledger and sourceIds normally.
- Write a one-line editorial angle, scene roles/bridges and evidence/interpretation distinction in brief. Add metadata.newsroomStyle="FINANCIAL_NEWSROOM_V2" and metadata.editorialAngle; preserve existing schema v2 fields. Run advisory newsroom check and fix issues before commit if possible; style heuristic is not a structural/factual gate or proof of human quality.
- CTA is appended by runner exactly once. Caption plain text, natural, under 50 words including hashtags; US_AM also 50–100 characters. Do not add unverified facts to caption. No automatic public video publication.

## Stream-specific angles
KR_AM: verified catalyst before opening -> what changes expectations -> 1–2 signals to watch today.
US_AM: completed US session -> dominant driver -> direct Korea transmission (SOX/FX/yields/exports) -> conditional implications.
KR_MID: clearly new material event since morning -> what changed -> consequence for remaining session. No material event, no job.
KR_CLOSE: closing result -> breadth/flow or sector driver -> what supports or challenges interpretation -> next-session checkpoint.
MACRO21: one fresh data or policy contrast -> mechanism -> impact on household/business/capital costs -> next release or observable signal. Do not recycle market close.

## Historical rewrite examples (03/12/2026; style only, NOT current facts, do not render)
Based only on jobs/kci-2026-12-03-kr-close.json and jobs/kci-2026-12-03-macro21.json.

### KR_CLOSE: breadth tells the story
- Lead: "KOSPI đã vượt mốc 5.500 điểm. Nhưng câu chuyện của phiên hôm nay không chỉ nằm ở mức tăng của chỉ số."
- Context: "Kết thúc phiên, KOSPI tăng hơn ba phần trăm, đánh dấu phiên đi lên thứ sáu liên tiếp. KOSDAQ cũng ghi nhận mức tăng tương tự."
- Bridge and explanation: "Nhìn vào dòng tiền, có một thay đổi đáng chú ý. Sau khi bán ròng trên KOSPI ở phiên trước, nhà đầu tư tổ chức đã trở lại mua ròng cùng khối ngoại. Trong khi đó, nhà đầu tư cá nhân bán ròng trên cả hai thị trường."
- Implication: "Sức mua cũng không chỉ tập trung ở Samsung và SK hynix. Nhóm máy móc thiết bị và xây dựng tăng lần lượt hơn bảy và sáu phần trăm. Diễn biến này cho thấy đà tăng đã lan sang một số nhóm ngành khác."
- Closing: "Ở phiên kế tiếp, điều cần kiểm chứng là liệu dòng tiền có tiếp tục lan rộng, hay quay lại tập trung vào các cổ phiếu vốn hóa lớn."
- CTA: "Theo mọi người, tín hiệu nào sẽ giúp đánh giá rõ hơn sức mạnh của nhịp tăng này? Cùng trao đổi ở phần bình luận nhé."

### MACRO21: assets versus spending power
- Lead: "Tài sản của các gia đình Hàn Quốc đang tăng, nhưng điều đó chưa đồng nghĩa với sức mua được cải thiện."
- Context: "Khảo sát công bố ngày ba tháng mười hai cho thấy tài sản ròng bình quân mỗi hộ đạt gần năm trăm triệu won vào cuối tháng ba, tăng năm phẩy sáu phần trăm so với một năm trước."
- Bridge and explanation: "Tuy nhiên, tiền để chi tiêu lại là câu chuyện khác. Thu nhập khả dụng bình quân năm hai nghìn không trăm hai mươi lăm chỉ tăng hai phần trăm. Giá trị tài sản có thể tăng mà dòng tiền hàng tháng không tăng tương ứng."
- Implication: "Khoảng cách này càng đáng chú ý với những hộ đang vay nợ. Hơn sáu mươi bốn phần trăm số hộ có nợ tài chính cho biết việc trả gốc và lãi là gánh nặng. Nếu chi phí vay còn cao, ngân sách tiêu dùng có thể tiếp tục bị thu hẹp."
- Closing: "Vì vậy, để đánh giá triển vọng tiêu dùng, cần theo dõi thu nhập khả dụng và nghĩa vụ trả nợ bên cạnh giá tài sản. Đây là những chỉ báo khác nhau, với kỳ đo khác nhau."
- CTA: "Theo mọi người, chỉ báo nào sẽ phản ánh rõ nhất khả năng chi tiêu của các gia đình trong thời gian tới? Chia sẻ góc nhìn của mình nhé."

These examples preserve the historical source-backed facts, not an updated report. No new claims or source URLs are implied.
