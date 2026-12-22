/* 運動訓練中心：各運動的規則全文 PDF（存放在 /rules/，每份都附官方來源）
   新增運動時：在 RULE_SETS 加一組，並在 PAGE_SET 把頁面檔名對應到那一組。 */
(function () {
  const D = (file, title, desc, pages, mb, src, from) => ({ file, title, desc, pages, mb, src, from });
  /* 本站無法下載收錄的文件（協會網站沒有加密或憑證有問題）：直接連到協會網站 */
  const X = (title, desc, src, from) => ({ file: null, title, desc, src, from });
  const FIBA = "https://assets.fiba.basketball/image/upload/";
  const RULE_SETS = {
    basketball: { ic: "🏀", name: "籃球", docs: [
      D("ctba-obri-2026-zh.pdf", "2026 國際籃球規則官方解釋（中文版 V1.0）", "中華民國籃球協會審定；官方判例，依條文編號排列", 159, 9.5, "https://basketball-tpe.org/item/3712", "中華民國籃球協會"),
      D("ctba-rule-changes-2026-zh.pdf", "2026 國際籃球規則修改摘要（中文版 V1.1）", "中華民國籃球協會審定；2026/10/1 起適用的規則變更", 8, 0.5, "https://basketball-tpe.org/item/3712", "中華民國籃球協會"),
      D("fiba-obr-2026.pdf", "FIBA Official Basketball Rules 2026", "籃球規則全文（英文），2026/10/1 起生效；手勢在附錄 A", 108, 10.1, FIBA + "documents-corporate-fiba-official-rules-2026-v1-0.pdf", "FIBA"),
      D("fiba-obri-2026.pdf", "FIBA Official Interpretations 2026（OBRI）", "官方規則解釋與判例，依條文編號排列（英文）", 161, 2.3, FIBA + "documents-corporate-fiba-official-rules-2026-interpretations-v1-0.pdf", "FIBA"),
      D("fiba-rule-changes-2026.pdf", "FIBA Rules Changes 2026", "2026 年版規則變更摘要（英文）", 25, 0.8, FIBA + "documents-corporate-fiba-official-rules-2026-rule-changes-v10a.pdf", "FIBA"),
      D("fiba-equipment-2026.pdf", "FIBA Basketball Equipment 2026", "球場、籃架、計時器等器材規格（英文）", 32, 3.0, FIBA + "documents-corporate-fiba-official-rules-2026-equipment-v1-0.pdf", "FIBA"),
    ]},
    basketballTable: { ic: "⏱️", name: "籃球紀錄台", docs: [
      D("fiba-table-officials-manual-v7.pdf", "FIBA Manual for Table Officials v7.0", "記錄員、計時員、進攻計時員手冊，依 2026 規則（英文）", 127, 17.7, "https://kki.is/library/Skrar/Fraedsla/FIBA_Table_Officials_Manual_v7_0_2026_en.pdf", "冰島籃球協會轉載 FIBA 原檔"),
      D("fiba-obr-2026.pdf", "FIBA Official Basketball Rules 2026", "籃球規則全文；記錄表寫法在附錄 B", 108, 10.1, FIBA + "documents-corporate-fiba-official-rules-2026-v1-0.pdf", "FIBA"),
    ]},
    basketball3x3: { ic: "🏀", name: "3x3 籃球", docs: [
      D("fiba-3x3-rules-2026.pdf", "FIBA 3x3 Basketball Rules 2026", "3x3 規則與器材全文（英文）", 132, 3.3, "https://www.koreabasketball.or.kr/static/2026_FIBA_3x3.pdf", "韓國籃球協會轉載 FIBA 原檔"),
    ]},
    football: { ic: "⚽", name: "足球", docs: [
      D("ctfa-laws-2025-26-zh.pdf", "國際足球規則 2025/26 中文版", "中華民國足球協會中譯本（2026/27 的修訂請看下一份）", 223, 5.2, "https://www.ctfa.com.tw/attachments/article/8109/2025-26%E4%B8%AD%E6%96%87%E7%89%88%E8%B6%B3%E7%90%83%E8%A6%8F%E5%89%87.pdf", "中華民國足球協會"),
      D("ctfa-changes-2026-27-zh.pdf", "規則改變 2026/27 中文版", "IFAB 2026/27 規則修訂中譯", 27, 0.9, "https://www.ctfa.com.tw/attachments/article/8389/Changes%20to%20the%20Laws%20of%20the%20Game%202026_27%20CH.pdf", "中華民國足球協會"),
      D("ifab-laws-2026-27.pdf", "IFAB Laws of the Game 2026/27", "最新版足球規則全文（英文）", 131, 22.1, "https://downloads.theifab.com/downloads/laws-of-the-game-202627-double-pages?l=en", "IFAB"),
      D("ifab-changes-2026-27.pdf", "IFAB Law changes 2026/27", "2026/27 規則修訂摘要（英文）", 31, 0.9, "https://downloads.theifab.com/downloads/changes-to-the-laws-of-the-game-202627?l=en", "IFAB"),
    ]},
    volleyball: { ic: "🏐", name: "排球", docs: [
      D("ctvba-volleyball-2025-2028-changes-zh.pdf", "2025–2028 新增、修訂中文排球規則", "中華民國排球協會公告的新版修訂重點（完整條文請看 FIVB 英文版）", 1, 0.2, "https://www.ctvba.org.tw/article/1776", "中華民國排球協會"),
      D("fivb-volleyball-rules-2025-2028.pdf", "FIVB Official Volleyball Rules 2025–2028", "排球規則全文（英文），含裁判手勢", 89, 4.9, "https://www.fivb.com/wp-content/uploads/2025/01/FIVB-Volleyball_Rules2025_2028-EN-v05.pdf", "FIVB"),
    ]},
    baseball: { ic: "⚾", name: "棒球", docs: [
      D("ctba-baseball-rules-zh.pdf", "中華民國棒球規則（民國 113 年 7 月版）", "中華民國棒球協會官網「棒球規則」區的最新版", 221, 9.1, "https://www.ctba.org.tw/baseball-rule", "中華民國棒球協會"),
      D("wbsc-baseball-rules-2025-2026.pdf", "WBSC Official Rules of Baseball 2025–2026", "棒球規則全文（英文）", 216, 3.2, "https://static.wbsc.org/uploads/federations/282/documents/9cecec45-9da5-3be3-729e-c00ea2e42244.pdf", "WBSC"),
      D("wbsc-baseball-differences.pdf", "WBSC 與 MLB 規則差異表", "WBSC 規則和 Official Baseball Rules 的不同處（英文）", 1, 0.1, "https://static.wbsc.org/uploads/federations/0/cms/documents/8e0a06bb-23d4-23c6-fcf0-29f379721497.pdf", "WBSC"),
      D("black-panther-2026-regulations.pdf", "2026 黑豹旗全國高中棒球大賽競賽規程", "中華民國棒球協會；國內業餘賽事的補充規定", 11, 0.4, "https://www.kfcivs.hlc.edu.tw/wp-content/uploads/sites/113/2026/08/1150022607A_attach07.pdf", "中華民國棒球協會（學校網站公告）"),
    ]},
    softball: { ic: "🥎", name: "壘球", docs: [
      X("2022–2025 快速壘球比賽規則（中文版）", "中華民國壘球協會中譯（協會官網目前最新的中文版）；協會網站憑證過期，本站無法直接收錄", "http://www.softball.org.tw/file/2022%E4%B8%AD%E6%96%87%E7%89%88%E8%A6%8F%E5%89%87.pdf", "中華民國壘球協會"),
      D("wbsc-softball-rules-2026-2029.pdf", "WBSC Official Rules of Softball 2026–2029 Fast Pitch", "快速壘球規則全文（英文）", 68, 1.9, "https://static.wbsc.org/uploads/federations/0/cms/documents/c4423d39-179f-04ec-9054-99f919b1f85b.pdf", "WBSC"),
      D("wbsc-softball-changes-2026-2029.pdf", "WBSC 2026–2029 Fast Pitch Rule Changes", "2026–2029 年版規則修訂（英文）", 14, 0.5, "https://static.wbsc.org/uploads/federations/0/cms/documents/f9fd6a91-d7e9-9bb1-99eb-4f81b8abbe59.pdf", "WBSC"),
      D("tainan-softball.pdf", "2026 協會盃全國壘球錦標賽競賽規程", "中華民國壘球協會；國內賽事的補充規定", 5, 0.4, "https://sports.tainan.gov.tw/app_tnsport/views/web/upload_file/MES-1786515776524.pdf", "中華民國壘球協會（臺南市體育處公告）"),
    ]},
    badminton: { ic: "🏸", name: "羽球", docs: [
      D("ctb-badminton-laws-zh.pdf", "羽球規則與執法指引（中文，2025/11/17 版）", "中華民國羽球協會；規則 v5.0（21 分制）＋技術職員指引 v8.0。2027 年 3×15 新制尚無中文版", 60, 2.0, "https://www.ctb.org.tw/information.asp?id=186", "中華民國羽球協會"),
      D("bwf-laws-v5-2025.pdf", "BWF Laws of Badminton（現行版 v5.0）", "現行羽球規則全文（英文），21 分制", 14, 0.5, "https://extranet.bwf.sport/docs/document-system/81/1466/1470/Section%204.1%20-%20Laws%20of%20Badminton%20-%2026%20April%202025%20V5.0%20(2)%20.pdf", "BWF"),
      D("bwf-laws-2027.pdf", "BWF Laws of Badminton（2027/1/4 起）", "新版規則全文（英文），改為 3×15 分制", 15, 0.6, "https://extranet.bwf.sport/docs/document-system/81/1466/1470/Section%204.1%20-%20Laws%20of%20Badminton%20-%20Effective%2004%20January%202027%20V2.pdf", "BWF"),
      D("bwf-itto-2026.pdf", "BWF Instructions to Technical Officials", "給裁判與司線的執法指引（英文），2026/10/23 起", 48, 1.0, "https://extranet.bwf.sport/docs/document-system/81/1466/1470/Section%204.1.1%20-%20Instructions%20to%20Technical%20Officials%20(ITTO)%20-%20Effective%2023%20October%202026%20V1.0.pdf", "BWF"),
    ]},
    beachVolleyball: { ic: "🏖️", name: "沙灘排球", docs: [
      D("fivb-beach-volleyball-rules-2025-2028.pdf", "FIVB Official Beach Volleyball Rules 2025–2028", "沙灘排球規則全文（英文），中華民國排球協會官網「沙灘排球規則」頁公告；中文版須向協會購買", 72, 5.1, "https://www.ctvba.org.tw/article/6/%E6%B2%99%E7%81%98%E6%8E%92%E7%90%83%E8%A6%8F%E5%89%87", "中華民國排球協會（FIVB 規則）"),
    ]},
    tabletennis: { ic: "🏓", name: "桌球", docs: [
      D("cttta-table-tennis-rules-115.pdf", "115 年中華民國桌球規則（公告版）", "中華民國桌球協會，民國 115 年版。原檔 52 MB，本站轉成灰階壓縮版以便手機開啟，原檔請見出處", 48, 5.6, "https://www.cttta.org.tw/download.asp", "中華民國桌球協會"),
      D("laws-of-table-tennis-2026-27.pdf", "The Laws of Table Tennis 2026–27", "國際桌總 2026 規則第 2 章原文（英文）", 7, 0.3, "https://www.tabletennisengland.co.uk/content/uploads/2026/07/Laws-of-Table-Tennis-2026-27.pdf", "英格蘭桌球協會轉載 ITTF 條文"),
    ]},
    tennis: { ic: "🎾", name: "網球", docs: [
      D("ctta-tennis-rules-2023-zh.pdf", "網球規則（裁判委員會修訂 2023，中文）", "依 ITF 規則中譯，2026 修訂請看英文版修訂文件", 17, 0.7, "https://www.tennis.org.tw/web/file/202311115233555662.pdf", "中華民國網球協會"),
      D("itf-rules-of-tennis-2026.pdf", "ITF Rules of Tennis 2026", "網球規則全文（英文）", 47, 1.7, "https://www.itftennis.com/media/7221/2026-rules-of-tennis-english.pdf", "ITF"),
      D("itf-amendments-2026.pdf", "ITF 2026 Amendments", "2026 年規則修訂（英文）", 1, 0.4, "https://www.itftennis.com/media/7224/2026-amendments-to-the-rules-of-tennis-and-beach-tennis.pdf", "ITF"),
    ]},
    pickleball: { ic: "🏓", name: "匹克球", docs: [
      D("ctpf-pickleball-rules-2025-zh.pdf", "GPF 2025 匹克球規則中文版", "中華民國匹克球總會官網規則區提供的中文版", 55, 2.4, "https://www.ctpf.org.tw/#/rules", "中華民國匹克球總會"),
      D("pickleball-rulebook-2026.pdf", "USA Pickleball Official Rulebook 2026", "匹克球規則全文（英文，2026 年 11 月修訂版）", 96, 2.1, "https://pickleballcanada.org/wp-content/uploads/2026/11/2026-Official-Rulebook-EN.pdf", "加拿大匹克球協會轉載 USA Pickleball 原檔"),
    ]},
    handball: { ic: "🤾", name: "手球", docs: [
      D("hkhb-handball-rules-2025-zh.pdf", "國際手球規則（2025 年 7 月 1 日版本，中文）", "中國香港手球總會編譯；中華民國手球協會官網沒有中文規則，暫用這份", 95, 2.3, "http://www.handball.org.hk/6_Referee/2025-2026/IHF%E6%89%8B%E7%90%83%E7%90%83%E4%BE%8B2025_20250905.pdf", "中國香港手球總會"),
      D("ihf-indoor-handball-rules-2025.pdf", "IHF Rules of the Game – Indoor Handball", "室內手球規則全文（英文），2025/7/1 起", 89, 2.7, "https://www.ihf.info/sites/default/files/2025-07/09A%20-%20Rules%20of%20the%20Game_Indoor%20Handball_E.pdf", "IHF"),
    ]},
    icehockey: { ic: "🏒", name: "冰球", docs: [
      D("iihf-rulebook-2026-27-zh.pdf", "IIHF 官方規則書 2026/27（繁體中文翻譯）", "依 IIHF 2026/27 英文版逐章翻譯的非官方中文版；條文有疑義時以英文版為準", 212, 7.1, "https://blob.iihf.com/iihf-media/iihfmvc/media/downloads/rule%20book/2026-27_iihf_rule_book.pdf", "IIHF 英文原版"),
      D("iihf-rule-book-2026-27.pdf", "IIHF Official Rulebook 2026/27", "冰球規則全文（英文）", 239, 12.3, "https://blob.iihf.com/iihf-media/iihfmvc/media/downloads/rule%20book/2026-27_iihf_rule_book.pdf", "IIHF"),
    ]},
    woodball: { ic: "🪵", name: "木球", docs: [
      D("ctwa-woodball-rules-zh.pdf", "木球規則（中文）", "中華民國木球協會官網「規則」區的木球規則", 24, 1.3, "https://www.woodball.org.tw/brand.php?lid=1020072915_013472210&sid=1020072915_03125431C", "中華民國木球協會"),
      D("iwbf-woodball-rules.pdf", "IWbF Rules of Woodball", "木球規則全文（英文），國際木球總會公開的最新修訂為 2016 年版", 31, 2.8, "https://iwbf-woodball.org/imagess/1021050620_0828E8213p3.pdf", "IWbF 國際木球總會"),
    ]},
    leleBaseball: { ic: "⚾", name: "樂樂棒球", docs: [
      X("樂樂棒球一般組規則（中文）", "中華民國樂樂棒球協會官網「規則」頁", "https://chba.org.tw/cmrule/", "中華民國樂樂棒球協會"),
      X("樂樂棒球全國賽規則（中文 PDF）", "中華民國樂樂棒球協會官網提供的全國賽規則", "https://chba.org.tw/wp-content/uploads/2023/02/%E6%A8%82%E6%A8%82%E6%A3%92%E7%90%83%E5%85%A8%E5%9C%8B%E8%B3%BD%E8%A6%8F%E5%89%87-2.pdf", "中華民國樂樂棒球協會"),
    ]},
    leleFootball: { ic: "⚽", name: "樂樂足球", docs: [
      D("ctfa-lele-football-zh.pdf", "國民小學樂樂足球簡易規則（中文）", "中華民國足球協會官網下載區（101 年版，官網上最新的樂樂足球規則）", 2, 0.1, "https://www.ctfa.com.tw/attachments/article/666/%E8%A6%8F%E5%89%870203Microsoft%20Word%20-%20101.pdf", "中華民國足球協會"),
    ]},
    dodgeball: { ic: "🔴", name: "躲避球", docs: [
      D("ctdba-dodgeball-rules-111-zh.pdf", "國際躲避球規則（111 年度公告版，中文）", "中華民國躲避球協會官網「比賽規則」區公告的規則", 14, 0.4, "https://sites.google.com/view/ctdba/%E6%AF%94%E8%B3%BD%E8%A6%8F%E5%89%87", "中華民國躲避球協會"),
    ]},
    futsal: { ic: "⚽", name: "五人制足球", docs: [
      D("ctfa-futsal-laws-2025-26-zh.pdf", "2025/26 五人制足球規則（中文）", "中華民國足球協會官網「足球規則」下載區", 189, 4.7, "https://www.ctfa.com.tw/download/lotg/8213-20260414.html", "中華民國足球協會"),
    ]},
    tchoukball: { ic: "🎯", name: "巧固球", docs: [
      X("FITB Official Tchoukball Rules", "國際巧固球總會官方規則（英文）；中華民國巧固球協會官網目前連不上，國內比賽依協會審定之最新規則", "https://fitb.org/wp-content/uploads/2026/04/rules-en.pdf", "FITB 國際巧固球總會"),
    ]},
    balloonVolleyball: { ic: "🎈", name: "氣球排球", docs: [
      D("ctfva-balloon-volleyball-rules-2024-zh.pdf", "氣球排球運動規則（2024 年 5 月修訂，中文）", "中華民國氣球排球協會官網「氣球排球介紹」頁提供的正式版規則", 8, 0.7, "https://ctfva.org/intro/", "中華民國氣球排球協會"),
    ]},
    airVolleyball: { ic: "🏐", name: "氣排球", docs: [
      X("中華民國排球協會 109 年第三屆氣排球競賽規程", "台灣查不到公開的氣排球協會規則全文；國內比賽依各賽會競賽規程", "https://www.ctvba.org.tw/files/articleAttr/20201109140419_QN4gb3aAAc.pdf", "中華民國排球協會"),
    ]},
    teqball: { ic: "⚽", name: "台克球", docs: [
      X("FITEQ Official Rules and Regulations（2026，英文）", "台灣查不到台克球協會公告的中文規則；依國際台克球總會官方規則，含 2026-05-16 起的新制", "https://cdn.buttercms.com/7OwLcwmTbKSyWbX8lKSk", "FITEQ 國際台克球總會"),
    ]},
    softtennis: { ic: "🎾", name: "軟式網球", docs: [
      D("ctsta-soft-tennis-rules-2019-zh.pdf", "軟式網球國際規則（2019 年版，中文）", "中華民國軟式網球協會官網「比賽規則」頁公告的最新版；含競賽規則、裁判規則、營運規則", 76, 5.2, "https://www.softtennis.org.tw/02abso_05.php", "中華民國軟式網球協會"),
    ]},
    sepaktakraw: { ic: "🟡", name: "藤球", docs: [
      D("istaf-sepaktakraw-law-2024-regu.pdf", "ISTAF Law of the Game 2024（三人制，英文）", "中華民國藤球協會官網「國際藤球規則（2024）」頁公告；協會未提供中文版", 21, 3.6, "https://www.ctstf.org.tw/OnePage.aspx?mid=53&id=34", "中華民國藤球協會"),
      D("istaf-sepaktakraw-law-2024-doubles.pdf", "ISTAF Law of the Game 2024（雙人制，英文）", "Double Regu 規則；同一頁公告", 21, 2.6, "https://www.ctstf.org.tw/OnePage.aspx?mid=53&id=34", "中華民國藤球協會"),
    ]},
    kabaddi: { ic: "🤼", name: "卡巴迪", docs: [
      D("ctkf-kabaddi-rules-aakf-zh.pdf", "卡巴迪規則（譯文，中英對照）", "中華民國卡巴迪運動協會官網「卡巴迪規則」頁公告的 AAKF 規則譯文（原為 Word 檔，轉為 PDF）", 22, 0.4, "https://www.ctkf.com.tw/OnePage.aspx?mid=2054", "中華民國卡巴迪運動協會"),
    ]},
    padel: { ic: "🎾", name: "配鬪球", docs: [
      D("ctpa-padel-rules-2026-zh.pdf", "配鬪球 Padel 規則（中文翻譯）", "中華民國配鬪球協會 2026 年 5 月 20 日第一次翻譯修訂；原文為 FIP 規則", 19, 0.3, "https://taiwanpadel.com/%e9%85%8d%e9%ac%aa%e7%90%83padel%e8%a6%8f%e5%89%87-%e4%b8%ad%e6%96%87%e7%bf%bb%e8%ad%af/", "中華民國配鬪球協會"),
    ]},
    footvolley: { ic: "⚽", name: "足排球", docs: [
      X("Footvolley Rules（英文）", "台灣查不到足排球協會或中文規則；依國際足排球規則", "https://footvolley.org/wp-content/uploads/2021/07/rules_en.pdf", "國際足排球（FIFV 體系）"),
    ]},
    athletics: { ic: "🏃", name: "田徑", docs: [
      D("ctaa-athletics-general-rules-zh.pdf", "田徑一般性運動規則", "中華民國田徑協會官網「田徑規則」區公告", 2, 0.2, "https://www.athletics.org.tw/public/web_page.aspx?id=196", "中華民國田徑協會"),
      X("World Athletics 競賽及技術規則（英文）", "田協中文版規則書為販售品（官網只公告目錄），全文以世界田徑總會最新英文版為準", "https://worldathletics.org/about-iaaf/documents/book-of-rules", "World Athletics"),
    ]},
    swimming: { ic: "🏊", name: "游泳", docs: [
      X("游泳規則（2018 年中文版）", "中華民國游泳協會官網公告的最新中文版（2018），部分條文已修訂", "https://swimming.org.tw/Upload/Web_Page/2018%E6%B8%B8%E6%B3%B3%E8%A6%8F%E5%89%87.pdf", "中華民國游泳協會"),
      X("World Aquatics Competition Regulations（英文）", "世界水上運動總會最新游泳規則（SW）", "https://www.worldaquatics.com/rules/competition-regulations", "World Aquatics"),
    ]},
    taekwondo: { ic: "🦵", name: "跆拳道", docs: [
      D("ctta-wt-competition-rules-2026-06-zh-en.pdf", "WT 競賽規則及解釋說明（2026 年 6 月 1 日生效，中英對照）", "中華民國跆拳道協會官網「跆拳道規則」頁公告的最新版", 91, 1.7, "https://www.tpetkd.org.tw/跆拳道規則", "中華民國跆拳道協會"),
    ]},
    judo: { ic: "🥋", name: "柔道", docs: [
      X("IJF 比賽規則（英文）", "台灣查不到柔道總會公告的中文規則全文；依國際柔道總會 2025–2028 規則", "https://www.ijf.org/documents", "國際柔道總會 IJF"),
    ]},
    karate: { ic: "👊", name: "空手道", docs: [
      X("WKF 空手競賽規則（2019 中譯本）", "中華民國空手道協會官網公告的中譯本（2019 年 1 月 1 日生效），部分條文已修訂", "http://www.ctkf.url.tw/j3e/images/2019WKFrules-CTKF.pdf", "中華民國空手道協會"),
      X("WKF Kumite / Kata Competition Rules（英文）", "世界空手道聯盟最新組手、型規則", "https://www.wkf.net/", "World Karate Federation"),
    ]},
    tugofwar: { ic: "🪢", name: "拔河", docs: [
      D("cttwa-tug-of-war-rules-2019-zh.pdf", "國際拔河運動比賽規則（中文）", "中華民國拔河運動協會官網「拔河運動規則」頁公告", 49, 1.4, "https://cttwa.org.tw/?page_id=1393", "中華民國拔河運動協會"),
    ]},
    archery: { ic: "🏹", name: "射箭", docs: [
      X("World Archery Rulebook（英文）", "射箭協會官網目前無法連線，也查不到公告的中文規則；依世界射箭總會最新規則", "https://www.worldarchery.sport/rulebook", "World Archery"),
    ]},
    weightlifting: { ic: "🏋️", name: "舉重", docs: [
      D("ctwa-iwf-tcrr-2026-zh-en.pdf", "IWF 技術與競賽規則 TCRR 2026（中英文版）", "中華民國舉重協會官網公告；中英文有出入以英文為準", 109, 2.0, "https://ctwa.org.tw/", "中華民國舉重協會"),
    ]},
    rugby: { ic: "🏉", name: "橄欖球", docs: [
      D("ctrfu-rugby-laws-2021-zh.pdf", "橄欖球比賽規則（繁體中文版，2021）", "中華民國橄欖球協會官網「最新橄欖球中文規則-繁體中文版」", 154, 6.5, "https://www.rocrugby.org.tw/rule.php?id=1", "中華民國橄欖球協會"),
      D("ctrfu-rugby-law-changes-2022-zh.pdf", "2022 世界橄欖球規則修正通知", "50:22、達陣線反攻踢等正式納入規則", 6, 0.4, "https://www.rocrugby.org.tw/rule.php?id=1", "中華民國橄欖球協會"),
      X("World Rugby Laws of the Game（英文線上版）", "2022 之後的修訂以世界橄欖球總會英文版為準", "https://laws.worldrugby.org/?charter=all", "World Rugby"),
      X("World Rugby 七人制變通規則（英文）", "七人制與十五人制的差異", "https://passport.world.rugby/laws-of-the-game/variations/sevens/", "World Rugby"),
    ]},
    gateball: { ic: "🔨", name: "槌球", docs: [
      X("臺中市全市運動大會 槌球競賽規程（115 年）", "中華民國槌球協會未公告規則全文；國內比賽依各賽會競賽規程與世界槌球聯盟規則", "https://www.wuri.taichung.gov.tw/media/1342318/9-115年臺中市第十六屆全市運動大會-槌球-競賽規程.pdf", "臺中市政府"),
    ]},
    korfball: { ic: "🧺", name: "合球", docs: [
      X("IKF Korfball Rules（英文）", "合球協會官網目前無法連線、查不到中文規則；依國際合球總會規則", "https://www.ikf.org/rules", "國際合球總會 IKF"),
    ]},
    golf: { ic: "⛳", name: "高爾夫", docs: [
      X("高爾夫規則（R&A 繁體中文線上版）", "R&A／USGA 2023 年版官方繁體中文；中華民國高爾夫協會未另外公告全文", "https://www.randa.org/zh-TW/rog", "R&A"),
    ]},
    bowling: { ic: "🎳", name: "保齡球", docs: [
      D("ctba-bowling-rules-2023-zh.pdf", "國際保齡球法規和比賽規則（2023 年審定版）", "中華民國保齡球協會官網「運動規範－運動規則」公告", 72, 0.8, "https://tpebowling.org.tw/", "中華民國保齡球協會"),
    ]},
    billiards: { ic: "🎱", name: "撞球", docs: [
      X("WPA 花式撞球規則（中英對照翻譯）", "中華民國撞球總會官網「撞球規則」區公告", "http://www.cuesports.org.tw/rules/wpa-rule/", "中華民國撞球總會"),
      X("WPA Rules of Play（英文）", "世界花式撞球協會最新規則", "https://wpapool.com/rules-of-play/", "WPA"),
    ]},
    hockey: { ic: "🏑", name: "曲棍球", docs: [
      X("中華民國曲棍球協會「曲棍球規則」頁", "FIH 賽事規程 2026 中文版與國內補充規定", "https://sites.google.com/view/roc-hockey/曲棍球規則", "中華民國曲棍球協會"),
      X("FIH Rules of Hockey（英文）", "國際曲棍球總會比賽規則", "https://www.fih.hockey/about-fih/official-documents/rules-of-hockey", "國際曲棍球總會 FIH"),
      X("FIH 室內曲棍球規則（英文 PDF）", "室內曲棍球分類依據", "https://www.fih.hockey/static-assets/pdf/fih-rules-of-indoor-hockey-dec-2022.pdf", "FIH"),
    ]},
    squash: { ic: "🎾", name: "壁球", docs: [
      X("World Squash Singles Rules（英文）", "台灣查不到壁球協會公告的中文規則；依世界壁球總會規則", "https://www.worldsquash.org/rules/", "World Squash"),
    ]},
    wrestling: { ic: "🤼", name: "角力", docs: [
      X("角力比賽規則 2026（中文 PDF）", "角力協會 115 年 1 月裁判委員會通過的最新修正版", "https://tpewrestling.weebly.com/uploads/1/2/0/4/120421298/%E4%B8%AD%E8%8F%AF%E6%B0%91%E5%9C%8B%E8%A7%92%E5%8A%9B%E5%8D%94%E6%9C%83%E6%9C%80%E6%96%B0%E4%BF%AE%E6%AD%A3%E8%A7%92%E5%8A%9B%E6%AF%94%E8%B3%BD%E8%A6%8F%E5%89%872026.pdf", "中華民國角力協會"),
      X("UWW 國際角力規則（2026 年 1 月版，英文 PDF）", "本頁題目依這一版核對", "https://cdn.uww.org/2026-01/wrestling_rules.pdf", "世界角力聯盟 UWW"),
    ]},
    fencing: { ic: "🤺", name: "擊劍", docs: [
      X("FIE Rules（英文）", "台灣查不到擊劍協會公告的中文規則；依國際擊劍總會規則", "https://fie.org/fie/documents/rules", "國際擊劍總會 FIE"),
    ]},
    boxing: { ic: "🥊", name: "拳擊", docs: [
      X("World Boxing Technical & Competition Rules（英文）", "台灣查不到拳擊協會公告的中文規則；依世界拳擊規則", "https://worldboxing.org/rules-regulations/", "World Boxing"),
    ]},
    wushu: { ic: "🥋", name: "武術（散打）", docs: [
      X("IWUF 國際武術總會規則（英文）", "台灣查不到武術協會公告的中文規則全文；依國際武術總會散打規則", "https://www.iwuf.org/", "國際武術總會 IWUF"),
    ]},
    shooting: { ic: "🎯", name: "射擊", docs: [
      X("ISSF 規則中譯（2025 年版，2026/1/1 生效）", "中華民國射擊協會官網公告的中譯 PDF（從這裡下載不了，連到協會原檔）", "http://www.shootingsport.org.tw/ezfiles/713/1713/img/9685/118628973.pdf", "中華民國射擊協會"),
      X("ISSF Rules（英文）", "國際射擊運動聯盟規則", "https://www.issf-sports.org/theissf/rules.ashx", "ISSF"),
      X("ISSF 2026/7/1 規則修訂摘要（英文 PDF）", "含飛靶決賽與加射的修訂", "https://www.asia-shooting.org/wp-content/uploads/2026/07/Summary-of-amendments-ISSF-Rules-01.07.2026.pdf", "亞洲射擊聯盟"),
    ]},
    gymnastics: { ic: "🤸", name: "體操", docs: [
      X("FIG Code of Points（英文）", "台灣查不到體操協會公告的中文評分規則；依國際體操總會規則", "https://www.gymnastics.sport/site/rules/", "國際體操總會 FIG"),
    ]},
    rowing: { ic: "🚣", name: "划船", docs: [
      X("World Rowing Rules of Racing（英文）", "台灣查不到划船協會公告的中文規則；依世界划船總會規則", "https://worldrowing.com/technical/rules/", "World Rowing"),
    ]},
    canoe: { ic: "🛶", name: "輕艇", docs: [
      X("ICF Canoe Sprint Competition Rules 2025（英文）", "台灣查不到輕艇協會公告的中文規則；依國際輕艇總會規則", "https://www.canoeicf.com/rules", "國際輕艇總會 ICF"),
    ]},
    waterpolo: { ic: "🤽", name: "水球", docs: [
      X("World Aquatics Water Polo Rules（英文）", "台灣查不到泳協公告的中文水球規則；依世界水上運動總會規則", "https://www.worldaquatics.com/rules/competition-regulations", "World Aquatics"),
    ]},
    netball: { ic: "🥅", name: "籃網球", docs: [
      X("World Netball Rules（英文）", "台灣查不到籃網球協會公告的中文規則；依世界籃網球總會規則", "https://netball.sport/game/the-rules-of-netball", "World Netball"),
    ]},
    floorball: { ic: "🏑", name: "地板曲棍球", docs: [
      X("IFF Rules of the Game（英文）", "台灣查不到協會公告的中文規則；依國際地板曲棍球總會規則", "https://floorball.sport/rules-and-regulations/", "IFF"),
    ]},
    flagfootball: { ic: "🏈", name: "腰旗美式足球", docs: [
      X("IFAF Flag Football Rules（英文）", "台灣查不到協會公告的中文規則；依國際美式足球總會規則", "https://americanfootball.sport/rules/", "IFAF"),
    ]},
    ultimate: { ic: "🥏", name: "極限飛盤", docs: [
      X("WFDF Rules of Ultimate（英文）", "台灣查不到協會公告的中文規則；依世界飛盤聯盟規則", "https://rules.wfdf.sport/", "WFDF"),
    ]},
    curling: { ic: "🥌", name: "冰壺", docs: [
      X("World Curling 規則（2026 年 9 月版，英文 PDF）", "台灣查不到協會公告的中文規則；含混合雙人", "https://worldcurling.org/wp-content/uploads/2026/08/Rules2026.pdf", "World Curling"),
    ]},
    cycling: { ic: "🚴", name: "自由車", docs: [
      X("UCI Regulations（英文）", "台灣查不到自由車協會公告的中文規則；依國際自由車總會規則", "https://www.uci.org/regulations/3MyLDDrwJCJJ0BGGOFzOat", "UCI"),
    ]},
    dragonboat: { ic: "🐉", name: "龍舟", docs: [
      X("IDBF Competition Regulations（英文）", "台灣查不到協會公告的中文規則；依國際龍舟聯合會規則，國內賽依競賽規程", "https://www.idbf.org/rules", "IDBF"),
    ]},
    rollerskating: { ic: "🛼", name: "滑輪溜冰（競速）", docs: [
      X("World Skate 競速規則（英文）", "台灣查不到協會公告的中文規則；依 World Skate 競速溜冰規則（英文）", "https://www.worldskate.org/speed/about/regulations.html", "World Skate 競速規則"),
    ]},
    diving: { ic: "🤿", name: "跳水", docs: [
      X("World Aquatics 規則（英文）", "台灣查不到協會公告的中文規則；依 World Aquatics 跳水規則（英文）", "https://www.worldaquatics.com/rules/competition-regulations", "World Aquatics"),
    ]},
    triathlon: { ic: "🏊", name: "鐵人三項", docs: [
      X("World Triathlon 競賽規則（英文）", "台灣查不到協會公告的中文規則；依 World Triathlon 競賽規則（英文）", "https://www.triathlon.org/about/downloads/category/competition_rules", "World Triathlon 競賽規則"),
    ]},
    equestrian: { ic: "🏇", name: "馬術", docs: [
      X("FEI 規則（英文）", "台灣查不到協會公告的中文規則；依 FEI 規則（英文）", "https://inside.fei.org/fei/regulations", "FEI"),
    ]},
    sailing: { ic: "⛵", name: "帆船", docs: [
      X("帆船競賽規則 RRS 2025–2028（英文 PDF）", "台灣查不到協會公告的中文規則；含附錄 B 風浪板、附錄 F 風箏衝浪", "https://static.cal-sailing.org/files/2025-2028-RRS-with-Changes-and-Corrections.pdf", "World Sailing"),
    ]},
    skateboarding: { ic: "🛹", name: "滑板", docs: [
      X("World Skate 滑板規則（英文）", "台灣查不到協會公告的中文規則；依 World Skate 滑板規則（英文）", "https://www.worldskate.org/skateboarding/about/regulations.html", "World Skate 滑板規則"),
    ]},
    poomsae: { ic: "🥋", name: "跆拳道品勢", docs: [
      D("ctta-wt-poomsae-rules-2024-zh-en.pdf", "世界跆拳道品勢競賽規則（2024 修訂，中英對照）", "中華民國跆拳道協會官網「跆拳道規則」頁公告的最新品勢規則", 48, 1.1, "https://www.tpetkd.org.tw/跆拳道規則", "中華民國跆拳道協會"),
    ]},
    wushuTaolu: { ic: "🥋", name: "武術套路", docs: [
      X("IWUF Wushu Taolu Competition Rules and Judging Methods 2024（英文）", "台灣查不到協會公告的套路中文規則；國際武術總會 2024 版（澳洲武術協會轉載）", "https://kungfuwushuaustralia.com/wp-content/uploads/WUSHU-TAOLU-COMPETITION-RULES-AND-JUDGING-METHODS-2024-1.pdf-1.pdf", "IWUF"),
    ]},
    beachHandball: { ic: "🤾", name: "沙灘手球", docs: [
      X("IHF Rules of the Game: Beach Handball（2026-04-01）", "台灣查不到協會公告的中文規則；國際手球總會官方規則下載頁", "https://www.ihf.info/regulations-documents/361", "IHF"),
    ]},
    slowpitch: { ic: "🥎", name: "慢速壘球", docs: [
      X("WBSC 慢速壘球規則重點", "台灣查不到協會公告的慢壘中文規則；世界棒壘球總會慢壘介紹（中文頁）", "https://www.wbsc.org/zh/organisation/softball/slow-pitch-softball", "WBSC"),
    ]},
    snooker: { ic: "🎱", name: "司諾克", docs: [
      X("WPBSA 司諾克規則（2025 年版，英文 PDF）", "台灣查不到司諾克中文規則；WPBSA 官方規則", "https://apes2023.co.nz/s/WPBSA-Snooker-and-Billiards-Rules-25.pdf", "WPBSA"),
      X("WPBSA 規則頁（英文）", "官方規則與更新", "https://wpbsa.com/rules/", "WPBSA"),
    ]},
    trackcycling: { ic: "🚴", name: "場地自由車", docs: [
      X("UCI 場地賽規則第 3 部（2026/1/1 版，法文 PDF）", "台灣查不到協會公告的中文規則；最新公開版本為法文", "https://www.belgiancycling.be/app/uploads/2026/04/03-F-UCI-0-260101-Epreuves-sur-Piste.pdf", "UCI"),
      X("UCI 規則總頁（英文）", "各部規則的官方下載頁", "https://www.uci.org/regulations/3MyLDDrwJCJJ0BGGOFzOat", "UCI"),
    ]},
    carom: { ic: "🎱", name: "開侖撞球", docs: [
      X("開侖撞球規則（英文 PDF）", "台灣查不到開侖中文規則；UMB 世界規則", "https://www.llb.su/files/Carom_Rules.pdf", "UMB"),
      X("歐洲開侖聯盟 2025–2026 規則（英文 PDF）", "與世界規則對照用", "https://www.eurobillard.org/medias/sport-rules/sport-rules-2025-2026/b-eng.pdf", "CEB"),
    ]},
    beachsoccer: { ic: "⚽", name: "沙灘足球", docs: [
      X("沙灘足球規則 2024／25（英文 PDF）", "足協網站沒有沙灘足球中文規則；FIFA 官方規則", "https://www.beachsoccer.cz/wp-content/uploads/2025/02/Beach-Soccer-2024-2025-EN_MAs.pdf", "FIFA"),
    ]},
    powerlifting: { ic: "🏋️", name: "健力", docs: [
      X("IPF 技術規則（2026/3/1 起適用，英文 PDF）", "台灣查不到協會公告的中文規則；國際健力總會技術規則", "https://www.irishpowerliftingfederation.com/wp-content/uploads/2026/03/2026-IPF-Technical-Rulebook-effective-01-March-2026-v3.pdf", "IPF"),
    ]},
    kickboxing: { ic: "🥊", name: "踢拳", docs: [
      X("WAKO 規則總覽（英文，含 2026 修訂公告）", "查到的協會網站沒有中文規則全文；依國際總會規則", "https://www.wako.sport/rules-overview", "WAKO"),
    ]},
    muaythai: { ic: "🥊", name: "泰拳", docs: [
      X("IFMA Rules and Regulations（英文 PDF）", "查到的協會資料沒有中文規則全文；依國際總會規則", "https://muaythai.sport/wp-content/uploads/2020/08/IFMA-Rules-and-Regulations-V2.01.pdf", "IFMA"),
    ]},
    jiujitsu: { ic: "🥋", name: "柔術（巴西柔術）", docs: [
      X("IBJJF Rules Book（英文）", "國內賽事採 JJIF 規則（台灣柔術總會審定中文版，網路上未找到全文）；本頁依 IBJJF 規則第 4 版對照", "https://ibjjf.com/books-videos", "IBJJF"),
    ]},
    sumo: { ic: "🤼", name: "相撲", docs: [
      X("日本相撲聯盟 審判規定（日文 PDF）", "查不到相撲協會公告的中文規則；依業餘相撲審判規定", "https://www.nihonsumo-renmei.jp/about/pdf/shinpankitei.pdf", "日本相撲聯盟"),
    ]},
    ropeskipping: { ic: "🪢", name: "跳繩", docs: [
      X("114 年全國民俗運動匯演 跳繩活動章程（中文 PDF）", "採中華民國民俗體育運動協會規則", "https://cses.chc.edu.tw/storage/074601/posts/2109/files/114%E5%B9%B4%E6%B0%91%E4%BF%97%E9%AB%94%E8%82%B2%E8%B7%B3%E7%B9%A9%E6%AF%94%E8%B3%BD%E7%AB%A0%E7%A8%8B.pdf", "運動部全民運動署"),
      X("IJRU Competition Manual 5.0.0（英文 PDF）", "國際賽項目與時間", "https://archive.ijru.sport/ijru/rule-books/5.0.0/%5B5.0.0%5D%20IJRU%20Rule%20Book%20-%20Competition%20Manual.pdf", "IJRU"),
    ]},
    kuoshu: { ic: "🥋", name: "國術", docs: [
      X("中華國術比賽規則（2021 年修訂版，中文 PDF）", "拳術兵器、徒手擂台、器械技擊擂台、掛技擂台", "https://kwfroc.ickf-kuoshu.org/wp-content/uploads/2021/05/2021%E4%B8%AD%E8%8F%AF%E5%9C%8B%E8%A1%93%E6%AF%94%E8%B3%BD%E8%A6%8F%E5%89%87%E4%BF%AE%E6%94%B920210403%E7%89%88.pdf", "中華民國國武術總會"),
      X("115 學年度全國中正盃國術錦標賽規程（中文 PDF）", "項目分類、服裝與兵器規定", "https://kwfroc.ickf-kuoshu.org/wp-content/uploads/2026/09/115%E5%AD%B8%E5%B9%B4%E5%BA%A6%E7%AC%AC41%E5%B1%86%E5%85%A8%E5%9C%8B%E4%B8%AD%E6%AD%A3%E7%9B%83%E5%9C%8B%E8%A1%93%E9%8C%A6%E6%A8%99%E8%B3%BD.pdf", "中華民國國武術總會"),
    ]},
    diabolo: { ic: "🪀", name: "扯鈴", docs: [
      X("114 年全國國小盃扯鈴錦標賽規程（中文 PDF）", "花式賽、指定動作賽、競速賽規則", "https://sports.tainan.gov.tw/app_tnsport/views/web/upload_file/MES-1741664050848.pdf", "中華民國民俗體育運動協會"),
      X("114 年全國民俗運動匯演 扯鈴活動章程（中文 PDF）", "競速、雙人迴旋互拋、對抗賽", "https://custom.nutn.edu.tw/upload/contest/rule/2025101021421562.pdf", "運動部全民運動署"),
    ]},
    artisticSkating: { ic: "🛼", name: "花式溜冰（輪式）", docs: [
      X("114 年理事長盃花式溜冰錦標賽規程（中文 PDF）", "國內組別、時間與指定動作", "https://sports.tainan.gov.tw/app_tnsport/views/web/upload_file/MES-1746090886321.pdf", "中華民國滑輪溜冰協會"),
      X("World Skate 花式溜冰技術規則 2026（英文）", "個人、雙人、隊形、冰舞分冊下載；滑輪溜冰協會引用的國際規則", "https://www.worldskate.org/artistic/about/regulations/category/1526-artistic-technical-rules-2026.html", "World Skate"),
    ]},
    inlineFreestyle: { ic: "🛼", name: "自由式輪滑", docs: [
      X("114 年總統盃自由式輪滑錦標賽規程（中文 PDF）", "速度過樁、花式繞樁、煞停、跳高的國內規定", "https://sports.tainan.gov.tw/app_tnsport/views/web/upload_file/MES-1736734511652.pdf", "中華民國滑輪溜冰協會"),
      X("World Skate 自由式輪滑規則（英文 PDF）", "國際規則；國內規程採 2020 年版", "https://app-cdn.sportity.com/851278df-027e-4f9b-8bf2-cf13cc0f088c/f7df320d-957f-4f32-9cc0-55a231fda304_INLINE%20FREESTYLE%20RULEBOOK.pdf", "World Skate"),
    ]},
    beachWrestling: { ic: "🏖️", name: "沙灘角力", docs: [
      X("UWW 沙灘角力規則 2025（英文 PDF）", "找不到角力協會公開的沙灘角力中文規則；依世界角力聯盟規則", "https://www.japan-wrestling.jp/wp-content/uploads/2026/03/2025Beach-Rule-2-1.pdf", "UWW"),
      X("UWW 2026 沙灘角力規則修訂說明（英文 PDF）", "2026 年 3 月公告的修訂項目", "https://cdn.uww.org/2026-03/06_beach_wrestling_rules_amendments.pdf", "UWW"),
      X("2025 年霸味盃全國沙灘角力錦標賽規程（中文 PDF）", "國內組別、量級、服裝與賽制", "https://sports.tainan.gov.tw/app_tnsport/views/web/upload_file/MES-1750215530501.pdf", "中華民國角力協會"),
    ]},
    volleyball9: { ic: "🏐", name: "九人制排球", docs: [
      X("114 年度九人制排球競賽規程（中文 PDF）", "網高 230 公分、每局 21 分、三局兩勝", "https://sports.tainan.gov.tw/app_tnsport/views/web/upload_file/MES-1750388950031.pdf", "國內競賽規程"),
      X("115 年臺南市市長盃排球錦標賽規程（中文 PDF）", "公教機關九人制組", "https://sports.tainan.gov.tw/app_tnsport/views/web/upload_file/MES-1777968712324.pdf", "臺南市政府體育局"),
      X("九人制排球規則（學校整理，中文）", "排球協會網站找不到九人制規則；這份以協會 1997 年規則為基礎，僅供參考", "http://sljh-hpedu.blogspot.com/2013/04/blog-post.html", "沙鹿國中健體領域"),
      X("日本 9 人制裁判實務手冊 2026（日文 PDF）", "日本九人制規則與國內不同，供對照", "https://www.jva.or.jp/wp-content/uploads/2026/04/9_manual_2026.pdf", "日本排球協會"),
    ]},
    freeride: { ic: "🏔️", name: "自由滑野雪（Freeride）", docs: [
      X("FIS Freeride 世錦賽 2026 規則書（英文 PDF）", "台灣查不到協會公告的中文規則；依 FIS 規則", "https://assets.fis-ski.com/f/252177/x/478d2726b4/fis-freeride-world-championships-andorra-2026-rulebook_final.pdf", "FIS"),
      X("FWT 2026 選手規則書（英文 PDF）", "NS、DNF、DNS、DQ 的判定", "https://assets.fis-ski.com/f/252177/x/9a69be1f38/2026-fwt-riders-rulebook-fis_final_public.pdf", "FWT"),
      X("FWT 評分說明（英文）", "五項評分標準", "https://freerideworldtour.com/judging", "FWT"),
    ]},
    americanFootball: { ic: "🏈", name: "美式足球（11 人制）", docs: [
      X("BAFA 美式足球規則 2026（英文）", "本頁題目依這一版整理；台灣查不到中文規則", "https://rules.bafra.info/rulebook/bafa2026/index.htm", "英國美式足球協會 BAFA"),
      X("IFAF 美式足球規則 2026（英文 PDF）", "國際規則，挪威協會公開版，含挪威調整", "https://amerikanskeidretter.no/wp-content/uploads/2026/02/IFAF-Football-Rules-and-Interpretations-2026-med-norske-tilpasninger.pdf", "IFAF"),
    ]},
    beachTennis: { ic: "🎾", name: "沙灘網球", docs: [
      X("ITF 沙灘網球規則 2023（英文 PDF）", "台灣查不到中文規則；依國際網球總會規則", "https://www.world.tennis/media/8999/rules-of-beach-tennis-2023.pdf", "ITF"),
      X("2026 年網球與沙灘網球規則修訂（英文 PDF）", "2026 年球拍表面規定", "https://www.world.tennis/media/7224/2026-amendments-to-the-rules-of-tennis-and-beach-tennis.pdf", "ITF"),
    ]},
    jianqiu: { ic: "🪶", name: "毽球", docs: [
      X("踢毽比賽規則（2023，含隔網踢毽賽，中文 PDF）", "協會公告規則", "https://custom.nutn.edu.tw/upload/rule/2024091308353052.pdf", "中華民國民俗體育運動協會"),
      X("115 年全國會長盃毽球錦標賽規程（中文 PDF）", "三人制與五人制的賽制", "https://sports.tainan.gov.tw/app_tnsport/views/web/upload_file/MES-1778045940137.pdf", "中華民國毽球協會"),
    ]},
    cupstacking: { ic: "🥤", name: "競技疊杯", docs: [
      X("WSSA 規則書（英文）", "台灣查不到協會公告的中文規則；依世界競技疊杯協會規則", "https://stackingleague.thewssa.com/rules/rule-book", "WSSA"),
    ]},
    lifesaving: { ic: "🛟", name: "水上救生", docs: [
      X("ILS 2025 年版游泳池競賽規則（中文 PDF）", "國際救生總會公布的中文版", "https://www.ilsf.org/wp-content/uploads/2025/08/ILS2025%E5%B9%B4%E7%89%88%E6%B8%B8%E6%B3%B3%E6%B1%A0%E7%AB%B6%E8%B3%BD%E8%A6%8F%E5%89%87-PDF.pdf", "ILS"),
      X("ILS 2021 競賽規則（中文 PDF，含沙灘項目）", "中華民國水上救生協會發行", "https://ilsf.org/wp-content/uploads/2021/05/2021Rules-and-RegulationsChinese.pdf", "中華民國水上救生協會"),
    ]},
    finswimming: { ic: "🤿", name: "蹼泳", docs: [
      X("CMAS Finswimming Rules 2025（英文 PDF）", "台灣查不到協會公告的中文規則；依國際總會規則", "https://koe.org.gr/uploads/docs/807225-cmas-finswimming-rulesv202502en-493e2.pdf", "CMAS"),
    ]},
    canoepolo: { ic: "🛶", name: "輕艇水球", docs: [
      X("ICF Canoe Polo Rules 2025（英文 PDF）", "輕艇協會規程指定採 ICF 最新規則；查不到中文版", "https://cdn.paddleworldwide.com/media/2025_icf_competition_rules_canoe_polo_-_final.pdf", "ICF"),
    ]},
    inlinehockey: { ic: "🏒", name: "直排輪曲棍球", docs: [
      X("World Skate Inline Hockey Rulebook 2027（英文）", "滑輪溜冰協會規程採 World Skate 規則；查不到中文版", "https://www.worldskate.org/inline-hockey/about/regulations.html", "World Skate"),
    ]},
    cheerleading: { ic: "📣", name: "啦啦隊", docs: [
      X("2026 競技啦啦隊規則（中文）", "協會公告的比賽規定、安全規則與評分標準", "https://www.ctca-cheer.org.tw/運動規則", "中華民國台灣競技啦啦隊協會"),
    ]},
    aerobic: { ic: "🤸", name: "有氧體操", docs: [
      X("FIG 有氧體操評分規則 2025–2028（英文）", "體操協會賽事採 FIG 規則；查不到中文版", "https://www.fig-aerobic.com/Rules_a1253.html", "FIG"),
    ]},
    bodybuilding: { ic: "💪", name: "健美", docs: [
      X("IFBB 男子健美規則 2026（英文 PDF）", "台灣查不到協會公告的中文規則；依國際總會規則", "https://ifbb.com/wp-content/uploads/2025/07/Mens-Bodybuilding-Rules-2026-1.pdf", "IFBB"),
    ]},
    orienteering: { ic: "🧭", name: "定向越野", docs: [
      X("IOF 徒步定向規則 2024（英文 PDF）", "台灣查不到協會公告的中文規則；依國際總會規則", "https://orienteering.sport/wp-content/uploads/2024/05/iof-rules-2024-v1.12.pdf", "IOF"),
    ]},
    darts: { ic: "🎯", name: "飛鏢", docs: [
      X("WDF Playing and Tournament Rules（英文 PDF）", "台灣查不到協會公告的中文規則；依國際總會規則", "https://site.dartswdf.com/wp-content/uploads/2020/05/2018-02-28_WDF_Playing_and_Tournament_Rules_rev20.pdf", "WDF"),
    ]},
    petanque: { ic: "⚪", name: "法式滾球", docs: [
      X("FIPJP 官方規則（英文 PDF）", "滾球協會網站有中文規則專區，本頁依英文版對照", "https://petanque.ee/wp-content/uploads/2024/09/Rahvusvahelised-reeglid.pdf", "FIPJP"),
      X("法式滾球規則專區（中文）", "協會網站", "https://petanquetpe.blogspot.com/search/label/%E6%B3%95%E5%BC%8F%E6%BB%BE%E7%90%83%E8%A6%8F%E5%89%87", "中華民國滾球協會"),
    ]},
    canoeSlalom: { ic: "🛶", name: "激流輕艇", docs: [
      X("ICF 輕艇激流規則 2025（英文 PDF）", "台灣查不到協會公告的中文規則；含輕艇越野", "https://cdn.paddleworldwide.com/media/2025_canoe_slalom_competition_rules_final.pdf", "ICF"),
      X("ICF 2026 規則附件（英文 PDF）", "輕艇越野分組與晉級", "https://cdn.paddleworldwide.com/media/2026_icf_canoe_slalom_rules_appendices.pdf", "ICF"),
    ]},
    beachsprint: { ic: "🚣", name: "海岸划船", docs: [
      X("World Rowing 2025 海岸划船與海灘衝刺規則（英文 PDF）", "台灣查不到協會公告的中文規則；依世界划船總會規則", "https://d2cx26qpfwuhvu.cloudfront.net/worldrowing/wp-content/uploads/2025/03/24183708/2025-World-Rowing-Rules-of-Racing-Coastal-Beach-Sprints-related-byelaws.pdf", "World Rowing"),
      X("2026 海岸划船規則裁判資料（英文 PDF）", "加時處罰的新版本", "https://rowingcanada.org/uploads/2026/04/2026-Coastal-Rules.-ENG-Umpire-resource_Feb_22_2026.pdf", "加拿大划船協會"),
    ]},
    climbing: { ic: "🧗", name: "運動攀登", docs: [
      X("IFSC 規則（英文）", "台灣查不到協會公告的中文規則；依 IFSC 規則（英文）", "https://www.ifsc-climbing.org/index.php/world-competition/event-regulations", "IFSC"),
    ]},
    breaking: { ic: "🕺", name: "霹靂舞", docs: [
      X("WDSF 規則（英文）", "台灣查不到協會公告的中文規則；依 WDSF 霹靂舞規則（英文）", "https://www.worlddancesport.org/Rule/Athlete/Competition", "WDSF"),
    ]},
    surfing: { ic: "🏄", name: "衝浪", docs: [
      X("ISA 規則（英文）", "台灣查不到協會公告的中文規則；依 ISA 競賽規則（英文）", "https://isasurf.org/rules/", "ISA"),
    ]},
    speedskating: { ic: "⛸️", name: "競速滑冰", docs: [
      X("ISU 規則（英文）", "台灣查不到協會公告的中文規則；依 ISU 競速滑冰規則（英文）", "https://www.isu.org/inside-isu/rules-regulations/", "ISU"),
    ]},
    shorttrack: { ic: "⛸️", name: "短道競速滑冰", docs: [
      X("ISU 規則（英文）", "台灣查不到協會公告的中文規則；依 ISU 短道競速規則（英文）", "https://www.isu.org/inside-isu/rules-regulations/", "ISU"),
    ]},
    figureskating: { ic: "⛸️", name: "花式滑冰", docs: [
      X("ISU 單人、雙人、冰舞規則（2026/6/12 版，英文 PDF）", "台灣查不到協會公告的中文規則；依 ISU 規則，含扣分表", "https://isu-d8g8b4b7ece7aphs.a03.azurefd.net/isudamcontainer/CMS/Corporate-Site/Governance/Isu-Regulations/3a--FS-Single---Pair-and-Ice-Dance-Sports-Rules-2026-1781102224-4036.pdf", "ISU"),
      X("ISU 冰舞技術手冊 2026–27（英文 PDF）", "韻律舞與自由舞指定動作", "https://isu-d8g8b4b7ece7aphs.a03.azurefd.net/isudamcontainer/CMS/Corporate-Site/Sports-Rules/Figure-Skating-Rules/Handbooks-Ice-Dance/Handbook-Ice-Dance-Technical-Panel-2026-27-1785741265-8548.pdf", "ISU"),
      X("ISU 隊列滑冰規則 2026（英文 PDF）", "Synchro12-16 與 Synchro9", "https://isudam.blob.core.windows.net/isudamcontainer/2026-SYS-Sports-Rules-FINAL-20260511-as-of-1-June-2026-1780065543-2454.pdf", "ISU"),
    ]},
    alpineskiing: { ic: "⛷️", name: "高山滑雪", docs: [
      X("FIS 高山滑雪文件（英文）", "台灣查不到協會公告的中文規則；依 FIS 高山滑雪規則（英文）", "https://www.fis-ski.com/inside-fis/document-library/alpine-documents", "FIS 高山滑雪文件"),
    ]},
    crosscountry: { ic: "🎿", name: "越野滑雪", docs: [
      X("FIS 越野滑雪文件（英文）", "台灣查不到協會公告的中文規則；依 FIS 越野滑雪規則（英文）", "https://www.fis-ski.com/inside-fis/document-library/cross-country-documents", "FIS 越野滑雪文件"),
    ]},
    skijumping: { ic: "🎿", name: "跳台滑雪", docs: [
      X("FIS 跳台滑雪文件（英文）", "台灣查不到協會公告的中文規則；依 FIS 跳台滑雪規則（英文）", "https://www.fis-ski.com/inside-fis/document-library/ski-jumping-documents", "FIS 跳台滑雪文件"),
    ]},
    nordiccombined: { ic: "🎿", name: "北歐兩項", docs: [
      X("FIS 北歐兩項文件（英文）", "台灣查不到協會公告的中文規則；依 FIS 北歐兩項規則（英文）", "https://www.fis-ski.com/inside-fis/document-library/nordic-combined-documents", "FIS 北歐兩項文件"),
    ]},
    biathlon: { ic: "🎯", name: "冬季兩項", docs: [
      X("IBU 文件下載（英文）", "台灣查不到協會公告的中文規則；依 IBU 規則（英文）", "https://www.biathlonworld.com/inside-ibu/downloads", "IBU下載"),
    ]},
    snowboard: { ic: "🏂", name: "單板滑雪", docs: [
      X("FIS 自由式與單板規則 ICR（2025 秋，英文 PDF）", "台灣查不到協會公告的中文規則；依 FIS 規則", "https://assets.ski.lv/documents/nolikumi/sbfsfk-new-icr-fall-2025.pdf", "FIS"),
      X("FIS 單板與自由滑雪裁判手冊（2023，英文 PDF）", "U 型池、坡面障礙、大跳台評分", "https://assets.fis-ski.com/f/252177/298852da13/fis_sb_fk-judgeshandbook_clean-fall-2023.pdf", "FIS"),
    ]},
    freestyleski: { ic: "⛷️", name: "自由式滑雪", docs: [
      X("FIS 自由式與單板規則 ICR（2025 秋，英文 PDF）", "台灣查不到協會公告的中文規則；依 FIS 規則", "https://assets.ski.lv/documents/nolikumi/sbfsfk-new-icr-fall-2025.pdf", "FIS"),
      X("FIS 單板與自由滑雪裁判手冊（2023，英文 PDF）", "U 型池、坡面障礙、大跳台評分", "https://assets.fis-ski.com/f/252177/298852da13/fis_sb_fk-judgeshandbook_clean-fall-2023.pdf", "FIS"),
      X("FIS 自由式滑雪評分手冊（英文 PDF）", "雪上技巧與空中技巧評分", "https://assets.fis-ski.com/f/252177/x/40158d23e4/freestyle-skiing-judging-handbook.pdf", "FIS"),
    ]},
    luge: { ic: "🛷", name: "雪橇（無舵雪橇）", docs: [
      X("FIL 文件（英文）", "台灣查不到協會公告的中文規則；依 FIL 規則（英文）", "https://www.fil-luge.org/en/documents", "FIL"),
    ]},
    bobsleigh: { ic: "🛷", name: "有舵雪橇", docs: [
      X("IBSF 文件（英文）", "台灣查不到協會公告的中文規則；依 IBSF 規則（英文）", "https://www.ibsf.org/en/inside-ibsf/downloads", "IBSF"),
    ]},
    skeleton: { ic: "🛷", name: "俯式冰橇", docs: [
      X("IBSF 文件（英文）", "台灣查不到協會公告的中文規則；依 IBSF 規則（英文）", "https://www.ibsf.org/en/inside-ibsf/downloads", "IBSF"),
    ]},
    skimo: { ic: "🏔️", name: "滑雪登山", docs: [
      X("ISMF（英文）", "台灣查不到協會公告的中文規則；依 ISMF 規則（英文）", "https://www.ismf-ski.org/", "ISMF"),
    ]},
    modernpentathlon: { ic: "🤺", name: "現代五項", docs: [
      X("UIPM 文件（英文）", "台灣查不到協會公告的中文規則；依 UIPM 競賽規則（英文）", "https://www.uipmworld.org/documents", "UIPM"),
    ]},
    artisticswimming: { ic: "🏊", name: "藝術游泳", docs: [
      X("World Aquatics 規則（英文）", "台灣查不到協會公告的中文規則；依 World Aquatics 藝術游泳規則（英文）", "https://www.worldaquatics.com/rules/competition-regulations", "World Aquatics"),
    ]},
    openwater: { ic: "🌊", name: "公開水域游泳", docs: [
      X("World Aquatics 規則（英文）", "台灣查不到協會公告的中文規則；依 World Aquatics 公開水域規則（英文）", "https://www.worldaquatics.com/rules/competition-regulations", "World Aquatics"),
    ]},
    rhythmic: { ic: "🎀", name: "韻律體操", docs: [
      X("FIG 評分規則（英文）", "台灣查不到協會公告的中文規則；依 FIG 韻律體操評分規則（英文）", "https://www.gymnastics.sport/site/rules/", "FIG 評分規則"),
    ]},
    trampoline: { ic: "🤸", name: "彈翻床", docs: [
      X("FIG 評分規則（英文）", "台灣查不到協會公告的中文規則；依 FIG 彈翻床評分規則（英文）", "https://www.gymnastics.sport/site/rules/", "FIG 評分規則"),
    ]},
    bmx: { ic: "🚲", name: "BMX 小輪車", docs: [
      X("UCI 規則（英文）", "台灣查不到協會公告的中文規則；依 UCI BMX 規則（英文）", "https://www.uci.org/regulations/3MyLDDrwJCJJ0BGGOFzOat", "UCI"),
    ]},
    mtb: { ic: "🚵", name: "登山車", docs: [
      X("UCI 規則（英文）", "台灣查不到協會公告的中文規則；依 UCI 登山車規則（英文）", "https://www.uci.org/regulations/3MyLDDrwJCJJ0BGGOFzOat", "UCI"),
    ]},
    lacrosse: { ic: "🥍", name: "袋棍球（六人制）", docs: [
      X("World Lacrosse 規則（英文）", "台灣查不到協會公告的中文規則；依 World Lacrosse Sixes 規則（英文）", "https://worldlacrosse.sport/the-game/rules/", "World Lacrosse"),
    ]},
    cricket: { ic: "🏏", name: "板球（T20）", docs: [
      X("MCC 板球規則（英文）", "台灣查不到協會公告的中文規則；依 ICC／MCC 板球規則（英文）", "https://www.lords.org/mcc/the-laws-of-cricket", "MCC 板球規則"),
    ]},
    baseball5: { ic: "⚾", name: "Baseball5（五人制棒球）", docs: [
      X("WBSC 文件（英文）", "台灣查不到協會公告的中文規則；依 WBSC Baseball5 規則（英文）", "https://www.wbsc.org/en/documents", "WBSC"),
    ]},
    paraWheelchairBasketball: { ic: "🏀", name: "輪椅籃球", docs: [
      D("ctpc-wheelchair-basketball-2024-zh.pdf", "2024 國際輪椅籃球規則（中文版）", "中華帕拉林匹克總會「國際規則」頁公告；IWBF 規則與輪椅規格（2025/2/3 版）", 122, 2.4, "https://www.ctsod.org.tw/public/web_page.aspx?id=247", "中華帕拉林匹克總會"),
    ]},
    paraSittingVolleyball: { ic: "🏐", name: "坐式排球", docs: [
      D("ctpc-sitting-volleyball-2022-2024-zh.pdf", "2022–2024 坐地排球規則（中文版）", "中華帕拉林匹克總會「國際規則」頁公告；World ParaVolley 官方規則中譯", 82, 3.3, "https://www.ctsod.org.tw/public/web_page.aspx?id=247", "中華帕拉林匹克總會"),
    ]},
    paraBoccia: { ic: "🎯", name: "地板滾球", docs: [
      D("ctpc-boccia-2025-2028-zh.pdf", "2025–2028 地板滾球國際規則（中文版）", "中華帕拉林匹克總會「國際規則」頁公告；World Boccia 規則中譯（115 年裁判委員會通過）", 34, 1.5, "https://www.ctsod.org.tw/public/web_page.aspx?id=247", "中華帕拉林匹克總會"),
    ]},
    paraWheelchairTennis: { ic: "🎾", name: "輪椅網球", docs: [
      D("ctpc-wheelchair-tennis-2026-zh.pdf", "2026 年輪椅網球規則（中文版）", "中華帕拉林匹克總會「國際規則」頁公告；ITF 網球規則＋輪椅網球規則", 40, 0.8, "https://www.ctsod.org.tw/public/web_page.aspx?id=247", "中華帕拉林匹克總會"),
    ]},
    paraTabletennis: { ic: "🏓", name: "帕拉桌球", docs: [
      D("ctpc-table-tennis-2025-zh.pdf", "國際桌球總會規則（2025 中文版）", "中華帕拉林匹克總會「國際規則」頁公告；身障條文在第 2.6.7、2.8.3、2.9.1.5、2.10.1.14 條", 212, 2.5, "https://www.ctsod.org.tw/public/web_page.aspx?id=247", "中華帕拉林匹克總會"),
      D("laws-of-table-tennis-2026-27.pdf", "The Laws of Table Tennis 2026–27", "最新版規則第 2 章（英文）；輪椅雙打 2.8.3 已改為「至少一人坐輪椅」", 7, 0.3, "https://www.tabletennisengland.co.uk/content/uploads/2026/07/Laws-of-Table-Tennis-2026-27.pdf", "英格蘭桌球協會轉載 ITTF 條文"),
    ]},
    paraGoalball: { ic: "🔔", name: "盲人門球", docs: [
      X("IBSA Goalball Rules and Regulations 2025（英文）", "台灣查不到協會公告的中文規則；依國際盲人運動總會官方規則", "https://ibsasport.org/news/new-2025-ibsa-goalball-rules/", "IBSA"),
    ]},
    paraBlindFootball: { ic: "⚽", name: "盲人足球", docs: [
      X("IBSA Football Laws of the Game 2026（英文）", "台灣查不到協會公告的中文規則；依國際盲人運動總會官方規則（德國球會轉載原檔）", "https://fcstpauli-blindenfussball.de/media/bmonuoof/2026-ibsa-football-laws-of-the-game_20260108111642669.pdf", "IBSA"),
    ]},
    paraBadminton: { ic: "🏸", name: "帕拉羽球", docs: [
      D("ctb-badminton-laws-zh.pdf", "羽球規則與執法指引（中文，2025/11/17 版）", "中華民國羽球協會；肢障羽球規定為規則中的斜體條文（1.1.1、5.2、9.1.3.1、9.1.4.1、9.1.6.1、13.3.4.1、13.3.10、13.4.6、16.5.3）", 60, 2.0, "https://www.ctb.org.tw/information.asp?id=186", "中華民國羽球協會"),
    ]},
    paraBowling: { ic: "🎳", name: "帕拉保齡球", docs: [
      D("ctpc-bowling-2023-zh.pdf", "2023 國際帕拉保齡球規則（中文版）", "中華帕拉林匹克總會「國際規則」頁公告", 18, 0.7, "https://www.ctsod.org.tw/public/web_page.aspx?id=247", "中華帕拉林匹克總會"),
    ]},
    paraArchery: { ic: "🏹", name: "帕拉射箭", docs: [
      D("ctpc-archery-2025-zh.pdf", "2025 世界射箭規則（帕拉射箭，中文版）", "中華帕拉林匹克總會「國際規則」頁公告；帕拉射箭在第 21 章", 56, 3.7, "https://www.ctsod.org.tw/public/web_page.aspx?id=247", "中華帕拉林匹克總會"),
    ]},
    paraShooting: { ic: "🎯", name: "帕拉射擊", docs: [
      D("ctpc-shooting-2026-2028-zh.pdf", "2026–2028 帕拉射擊規則（中文版）", "中華帕拉林匹克總會「國際規則」頁公告", 41, 1.5, "https://www.ctsod.org.tw/public/web_page.aspx?id=247", "中華帕拉林匹克總會"),
    ]},
    paraPowerlifting: { ic: "🏋️", name: "帕拉健力", docs: [
      D("ctpc-powerlifting-2025-zh.pdf", "2025 世界帕拉健力規則（中文版）", "中華帕拉林匹克總會「國際規則」頁公告；臥舉", 59, 0.9, "https://www.ctsod.org.tw/public/web_page.aspx?id=247", "中華帕拉林匹克總會"),
    ]},
    paraAthletics: { ic: "🏃", name: "帕拉田徑", docs: [
      D("ctpc-athletics-2024-zh.pdf", "2024 世界帕拉田徑規則（中文版）", "中華帕拉林匹克總會「國際規則」頁公告", 173, 3.7, "https://www.ctsod.org.tw/public/web_page.aspx?id=247", "中華帕拉林匹克總會"),
    ]},
    paraSwimming: { ic: "🏊", name: "帕拉游泳", docs: [
      D("ctpc-swimming-2024-zh.pdf", "2024 世界帕拉游泳規則（中文版）", "中華帕拉林匹克總會「國際規則」頁公告", 64, 0.9, "https://www.ctsod.org.tw/public/web_page.aspx?id=247", "中華帕拉林匹克總會"),
    ]},
    paraJudo: { ic: "🥋", name: "視障柔道", docs: [
      D("ctpc-judo-2022-2024-zh.pdf", "IBSA 柔道規則 2022–2024（中文版）", "中華帕拉林匹克總會「國際規則」頁公告", 16, 1.1, "https://www.ctsod.org.tw/public/web_page.aspx?id=247", "中華帕拉林匹克總會"),
    ]},
    paraTaekwondo: { ic: "🦶", name: "帕拉跆拳道", docs: [
      D("ctpc-taekwondo-2023-zh.pdf", "2023 世界帕拉跆拳道競賽規則（中文版）", "中華帕拉林匹克總會「國際規則」頁公告；對打", 52, 0.7, "https://www.ctsod.org.tw/public/web_page.aspx?id=247", "中華帕拉林匹克總會"),
    ]},
    paraWheelchairFencing: { ic: "🤺", name: "輪椅擊劍", docs: [
      D("ctpc-wheelchair-fencing-2022-zh.pdf", "國際輪椅擊劍競賽規則（2022 年 10 月 v04，中文版）", "中華帕拉林匹克總會「國際規則」頁公告；技術規則", 42, 1.4, "https://www.ctsod.org.tw/public/web_page.aspx?id=247", "中華帕拉林匹克總會"),
    ]},
    paraCurling: { ic: "🥌", name: "輪椅冰壺", docs: [
      D("ctpc-curling-2023-zh.pdf", "世界冰壺規則（2023 年 7 月，中文版）", "中華帕拉林匹克總會「國際規則」頁公告；輪椅冰壺在 R14、R15", 70, 1.3, "https://www.ctsod.org.tw/public/web_page.aspx?id=247", "中華帕拉林匹克總會"),
    ]},
    paraTriathlon: { ic: "🚴", name: "帕拉鐵人三項", docs: [
      D("ctpc-triathlon-2022-zh.pdf", "世界鐵人三項競賽規則（中文版）", "中華帕拉林匹克總會「國際規則」頁公告；帕拉鐵人三項在第 17 章", 157, 2.3, "https://www.ctsod.org.tw/public/web_page.aspx?id=247", "中華帕拉林匹克總會"),
    ]},
    paraDance: { ic: "💃", name: "輪椅舞蹈", docs: [
      D("ctpc-dance-2018-zh.pdf", "世界帕拉舞蹈運動規則（2018，中文版）", "中華帕拉林匹克總會「國際規則」頁公告", 25, 0.9, "https://www.ctsod.org.tw/public/web_page.aspx?id=247", "中華帕拉林匹克總會"),
    ]},
    paraWheelchairRugby: { ic: "🏉", name: "輪椅橄欖球", docs: [
      X("Wheelchair Rugby International Rules 2026（英文）", "台灣查不到協會公告的中文規則；依世界輪椅橄欖球總會官方規則（2026/1/1 生效）", "https://worldwheelchair.rugby/wheelchair-rugby-rules/", "World Wheelchair Rugby"),
    ]},
    paraIcehockey: { ic: "🏒", name: "帕拉冰球", docs: [
      X("World Para Ice Hockey 規則（英文）", "台灣查不到協會公告的中文規則；依 World Para Ice Hockey 規則（英文）", "https://www.paralympic.org/ice-hockey/rules", "World Para Ice Hockey"),
    ]},
    paraAlpineskiing: { ic: "⛷️", name: "帕拉高山滑雪", docs: [
      X("Para Alpine Skiing 規則（英文）", "台灣查不到協會公告的中文規則；依帕拉高山滑雪規則（英文）", "https://www.paralympic.org/alpine-skiing/rules", "Para Alpine Skiing"),
    ]},
    paraCrosscountry: { ic: "🎿", name: "帕拉越野滑雪", docs: [
      X("Para Nordic Skiing 規則（英文）", "台灣查不到協會公告的中文規則；依帕拉越野滑雪規則（英文）", "https://www.paralympic.org/nordic-skiing/rules", "Para Nordic Skiing"),
    ]},
    paraBiathlon: { ic: "🎯", name: "帕拉冬季兩項", docs: [
      X("Para Nordic Skiing 規則（英文）", "台灣查不到協會公告的中文規則；依帕拉冬季兩項規則（英文）", "https://www.paralympic.org/nordic-skiing/rules", "Para Nordic Skiing"),
    ]},
    paraSnowboard: { ic: "🏂", name: "帕拉單板滑雪", docs: [
      X("Para Snowboard 規則（英文）", "台灣查不到協會公告的中文規則；依帕拉單板滑雪規則（英文）", "https://www.paralympic.org/snowboard/rules", "Para Snowboard"),
    ]},
    paraRowing: { ic: "🚣", name: "帕拉划船", docs: [
      X("World Rowing 規則（英文）", "台灣查不到協會公告的中文規則；依 World Rowing 帕拉划船規則（英文）", "https://worldrowing.com/technical/rules/", "World Rowing"),
    ]},
    paraClimbing: { ic: "🧗", name: "帕拉攀岩", docs: [
      X("帕拉攀岩競賽規程（2026/1，英文 PDF）", "中華帕拉林匹克總會尚未提供中文規則；World Climbing（原 IFSC）規則", "https://images.ifsc-climbing.org/ifsc/image/private/t_q_good/prd/j4p9tjj4kwngy5qykrsr.pdf", "World Climbing"),
      X("競賽規則（2026/1，英文 PDF）", "攀爬失敗、「+」與技術事故的定義", "https://images.ifsc-climbing.org/ifsc/image/private/t_q_good/prd/jaq7awz9jmqwpddwnbpr.pdf", "World Climbing"),
      X("器材規則（2026/1，英文 PDF）", "B1 眼罩與義肢規定", "https://images.ifsc-climbing.org/ifsc/image/private/t_q_good/prd/sxpa5laq1l5pwrosreef.pdf", "World Climbing"),
    ]},
    paraCanoe: { ic: "🛶", name: "帕拉輕艇", docs: [
      X("ICF 規則（英文）", "台灣查不到協會公告的中文規則；依 ICF 帕拉輕艇規則（英文）", "https://www.canoeicf.com/rules", "ICF"),
    ]},
    paraCycling: { ic: "🚴", name: "帕拉自由車", docs: [
      X("UCI 帕拉自由車規則第 16 部（2026/10/1 版，英文 PDF）", "台灣查不到協會公告的中文規則；含公路、接力、場地與分級", "https://assets.ctfassets.net/761l7gh5x5an/2hSKKwLFWuz8ApFjJHZVWf/cdbade9308cf360207a9e432c130fa28/16-PAR-20261001-E.pdf", "UCI"),
    ]},
    paraEquestrian: { ic: "🏇", name: "帕拉馬術", docs: [
      X("FEI 帕拉馬術規則（英文）", "台灣查不到協會公告的中文規則；依 FEI 帕拉馬術規則（英文）", "https://inside.fei.org/fei/regulations/para-equestrian", "FEI 帕拉馬術規則"),
    ]},
  };
  const PAGE_SET = {
    "basketball": "basketball", "player-basketball": "basketball", "coach-basketball": "basketball",
    "basketball-table": "basketballTable", "basketball3x3": "basketball3x3", "football": "football", "volleyball": "volleyball",
    "baseball-intl": "baseball", "baseball-tw": "baseball", "softball-intl": "softball", "softball-tw": "softball",
    "badminton": "badminton", "tabletennis": "tabletennis", "tennis": "tennis", "pickleball": "pickleball",
    "handball": "handball", "icehockey": "icehockey", "woodball": "woodball",
    "lele-baseball": "leleBaseball", "lele-football": "leleFootball",
    "dodgeball": "dodgeball", "futsal": "futsal", "tchoukball": "tchoukball", "balloon-volleyball": "balloonVolleyball", "air-volleyball": "airVolleyball", "teqball": "teqball", "softtennis": "softtennis", "sepaktakraw": "sepaktakraw", "kabaddi": "kabaddi", "padel": "padel", "beach-volleyball": "beachVolleyball", "sandpaper": "tabletennis", "footvolley": "footvolley",
    "athletics": "athletics", "swimming": "swimming", "taekwondo": "taekwondo", "judo": "judo", "karate": "karate", "tugofwar": "tugofwar", "archery": "archery", "weightlifting": "weightlifting",
    "rugby": "rugby", "gateball": "gateball", "korfball": "korfball", "golf": "golf", "bowling": "bowling", "billiards": "billiards", "hockey": "hockey", "squash": "squash",
    "wrestling": "wrestling", "fencing": "fencing", "boxing": "boxing", "wushu": "wushu", "shooting": "shooting", "gymnastics": "gymnastics", "rowing": "rowing", "canoe": "canoe", "canoe-slalom": "canoeSlalom", "kickboxing": "kickboxing", "muaythai": "muaythai", "jiujitsu": "jiujitsu", "sumo": "sumo", "ropeskipping": "ropeskipping", "jianqiu": "jianqiu", "americanfootball": "americanFootball", "beachtennis": "beachTennis", "artisticskating": "artisticSkating", "inlinefreestyle": "inlineFreestyle", "beach-wrestling": "beachWrestling", "volleyball9": "volleyball9", "freeride": "freeride", "kuoshu": "kuoshu", "diabolo": "diabolo", "cupstacking": "cupstacking", "lifesaving": "lifesaving", "finswimming": "finswimming", "canoepolo": "canoepolo", "inlinehockey": "inlinehockey", "cheerleading": "cheerleading", "aerobic": "aerobic", "bodybuilding": "bodybuilding", "orienteering": "orienteering", "darts": "darts", "petanque": "petanque", "trackcycling": "trackcycling", "carom": "carom", "beachsoccer": "beachsoccer", "powerlifting": "powerlifting", "poomsae": "poomsae", "wushu-taolu": "wushuTaolu", "shotgun": "shooting", "beach-handball": "beachHandball", "slowpitch": "slowpitch", "snooker": "snooker", "beachsprint": "beachsprint",
    "waterpolo": "waterpolo", "netball": "netball", "floorball": "floorball", "flagfootball": "flagfootball", "ultimate": "ultimate", "curling": "curling", "cycling": "cycling", "dragonboat": "dragonboat",
    "rollerskating": "rollerskating", "diving": "diving", "triathlon": "triathlon", "equestrian": "equestrian", "sailing": "sailing", "skateboarding": "skateboarding", "climbing": "climbing", "breaking": "breaking", "surfing": "surfing", "speedskating": "speedskating", "shorttrack": "shorttrack", "figureskating": "figureskating", "alpineskiing": "alpineskiing", "crosscountry": "crosscountry", "skijumping": "skijumping", "nordiccombined": "nordiccombined", "biathlon": "biathlon", "snowboard": "snowboard", "freestyleski": "freestyleski", "luge": "luge", "bobsleigh": "bobsleigh", "skeleton": "skeleton", "skimo": "skimo",
    "modernpentathlon": "modernpentathlon", "artisticswimming": "artisticswimming", "openwater": "openwater", "rhythmic": "rhythmic", "trampoline": "trampoline", "bmx": "bmx", "mtb": "mtb", "lacrosse": "lacrosse", "cricket": "cricket", "baseball5": "baseball5",
    "para-wheelchair-basketball": "paraWheelchairBasketball", "para-sitting-volleyball": "paraSittingVolleyball", "para-boccia": "paraBoccia", "para-wheelchair-tennis": "paraWheelchairTennis", "para-tabletennis": "paraTabletennis", "para-goalball": "paraGoalball", "para-blind-football": "paraBlindFootball",
    "para-badminton": "paraBadminton", "para-bowling": "paraBowling", "para-archery": "paraArchery", "para-shooting": "paraShooting", "para-powerlifting": "paraPowerlifting", "para-athletics": "paraAthletics", "para-swimming": "paraSwimming", "para-judo": "paraJudo", "para-taekwondo": "paraTaekwondo", "para-wheelchair-fencing": "paraWheelchairFencing", "para-curling": "paraCurling", "para-triathlon": "paraTriathlon", "para-dance": "paraDance", "para-wheelchair-rugby": "paraWheelchairRugby",
    "para-icehockey": "paraIcehockey", "para-alpineskiing": "paraAlpineskiing", "para-crosscountry": "paraCrosscountry", "para-biathlon": "paraBiathlon", "para-snowboard": "paraSnowboard",
    "para-rowing": "paraRowing", "para-climbing": "paraClimbing", "para-canoe": "paraCanoe", "para-cycling": "paraCycling", "para-equestrian": "paraEquestrian",
    "player-baseball": "baseball", "coach-baseball": "baseball", "player-softball": "softball", "coach-softball": "softball",
    "volleyball-table": "volleyball", "para-sitting-volleyball-table": "paraSittingVolleyball",
    "player-badminton": "badminton", "coach-badminton": "badminton", "player-tabletennis": "tabletennis", "coach-tabletennis": "tabletennis",
    "player-para-badminton": "paraBadminton", "coach-para-badminton": "paraBadminton", "player-para-tabletennis": "paraTabletennis", "coach-para-tabletennis": "paraTabletennis",
    "player-para-wheelchair-basketball": "paraWheelchairBasketball", "coach-para-wheelchair-basketball": "paraWheelchairBasketball",
    "player-para-sitting-volleyball": "paraSittingVolleyball", "coach-para-sitting-volleyball": "paraSittingVolleyball",
    "player-para-wheelchair-rugby": "paraWheelchairRugby", "coach-para-wheelchair-rugby": "paraWheelchairRugby",
    "player-para-goalball": "paraGoalball", "coach-para-goalball": "paraGoalball",
    "player-para-blind-football": "paraBlindFootball", "coach-para-blind-football": "paraBlindFootball",
    "player-para-boccia": "paraBoccia", "coach-para-boccia": "paraBoccia",
    "para-wheelchair-basketball-table": "paraWheelchairBasketball",

  };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const docHTML = d => (d.file
    ? `<a class="doc" href="rules/${d.file}" target="_blank" rel="noopener"><b>${esc(d.title)}</b><span>${esc(d.desc)}（${d.pages} 頁，${d.mb} MB）</span></a>`
    : `<a class="doc" href="${esc(d.src)}" target="_blank" rel="noopener"><b>🔗 ${esc(d.title)}</b><span>${esc(d.desc)}</span></a>`)
    + `<div class="kbd" style="margin:-4px 0 8px 2px;font-size:.78rem">出處：<a href="${esc(d.src)}" target="_blank" rel="noopener">${esc(d.from)}</a></div>`;
  const G = typeof window !== "undefined" ? window : self; /* 離線快取（sw.js）也會讀這份清單 */
  G.RULE_SETS = RULE_SETS; G.RULE_PAGE_SET = PAGE_SET; G.ruleDocHTML = docHTML;
  if (typeof document === "undefined") return;

  /* 練習頁：標題列加「📄 規則全文」按鈕；規則速查最上面列出全文 PDF */
  function setup() {
    const page = (location.pathname.split("/").pop() || "").replace(/\.html$/, "");
    const set = RULE_SETS[PAGE_SET[page]];
    if (!set || new URLSearchParams(location.search).has("embed")) return;
    const back = document.querySelector('header a[href="index.html"]');
    if (back && !document.getElementById("rulesBtn")) {
      const a = document.createElement("a");
      a.id = "rulesBtn"; a.className = "chip"; a.href = "rules.html#" + PAGE_SET[page];
      a.style.textDecoration = "none"; a.textContent = "📄 規則全文";
      /* 兩顆按鈕上下排，手機上標題才不會被擠窄 */
      const col = document.createElement("div"); col.className = "hnav";
      col.style.cssText = "display:flex;flex-direction:column;gap:6px;align-items:stretch;text-align:center;flex:none";
      back.parentNode.insertBefore(col, back);
      col.appendChild(back); col.appendChild(a);
    }
    const old = document.querySelector(".docs");
    if (old && !document.getElementById("ruleDocs")) {
      const box = document.createElement("div");
      box.className = "docs"; box.id = "ruleDocs";
      box.innerHTML = `<div class="rh">📄 規則全文 PDF（中文版排在前面，點擊開啟）</div>` + set.docs.map(docHTML).join("");
      old.parentNode.insertBefore(box, old);
      const h = old.querySelector(".rh"); if (h) h.textContent = "🔗 官方網站與其他參考";
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setup); else setup();
})();
