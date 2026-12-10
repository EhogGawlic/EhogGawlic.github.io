/**
 * Returns an element by its ID.
 *
 * @param {String} id
 * @returns {HTMLElement}
 */
function getEl(id) {
    return document.getElementById(id)
}
/**
 *
 * @param {String} id
 * @returns {HTMLCanvasElement}
 */
function canv(id) {
    return getEl(id)
}
const canvas = canv("canvas")
canvas.width = innerHeight - 75
canvas.height = innerHeight - 75
const multamount = 1 //(innerHeight-75)/innerHeight
const ma = 1 / multamount
let offX = 0
canvas.style.width = innerHeight - 75 + "px"
canvas.style.height = innerHeight - 75 + "px"
const ctx = canvas.getContext("2d"),
    xinp = getEl("xinp"),
    yinp = getEl("yinp"),
    winp = getEl("winp"),
    cinp = getEl("cinp"),
    binp = getEl("binp"),
    vxinp = getEl("vxinp"),
    vyinp = getEl("vyinp"),
    abbtn = getEl("addballbtn"),
    addboxbtn = getEl("addboxbtn"),
    rinp = getEl("rinp"),
    bwinp = getEl("bwinp"),
    bhinp = getEl("bhinp"),
    bainp = getEl("bainp"),
    bmassinp = getEl("bmassinp"),
    bcolinp = getEl("bcolinp"),
    dinp = getEl("dinp"),
    presets = getEl("presets"),
    fpsEl = getEl("FPS"),
    autoc = getEl("autoc"),
    substeps = getEl("substeps"),
    hidden = getEl("hidden"),
    rbbtn = getEl("remove"),
    clearbtn = getEl("clearbtn"),
    swi = getEl("swi"),
    acs = getEl("acs"),
    fixed = getEl("fixed"),
    albtn = getEl("albtn"),
    lwinp = getEl("lwinp"),
    clearufbtn = getEl("clearufbtn"),
    savelnk = getEl("savelnk"),
    savebtn = getEl("savebtn"),
    savebtnc = getEl("savebntc"),
    saveinp = getEl("saveinp"),
    ppbtn = getEl("ppbtn"),
    rstbtn = getEl("rstbtn"),
    lmenu = getEl("leftmenu"),
    rmenu = getEl("rightmenu"),
    avbtn = getEl("avbtn"),
    vninp = getEl("vninp"),
    ocvbtn = getEl("ocvbtn"),
    afbtn = getEl("afbtn"),
    fsinp = getEl("fsinp"),
    stinp = getEl("stinp"),
    scinp = getEl("scinp"),
    asinp = getEl("addselect"),
    dbtn = getEl("dbtn"),
    stbtn = getEl("settingsbtn"),
    grinp = getEl("gravinp"),
    settings = getEl("settings"),
    tcansrc = getEl("tcansrc"),
    ceinp = getEl("ceinp"),
    lninp = getEl("lni"),
    okbtn = getEl("okbtn1"),
    msinp = getEl("msinp"),
    sps = getEl("sps"),
    acb = getEl("acb"),
    bcb = getEl("bcb"),
    cresinp = getEl("cres"),
    dsbtn = getEl("2sbtn"),
    tsbtn = getEl("3sbtn"),
    clinp = getEl("lcolinp"),
    saveslotinp = getEl("saveslot"),
    bottommenu = getEl("bottommenu"),
    btypeinp = getEl("dtypeinp"),
    bldok = getEl("bldok"),
    abmbtn = getEl("bombbtn"),
    arbtn = getEl("arbtn"),
    //polys,
    pcol = getEl("pcol"),
    pdens = getEl("pdens"),
    pcanv = getEl("polycanvas"),
    abarbtn = getEl("abarbtn"),
    pctx = pcanv.getContext("2d")
pcanv.width = parseInt(pcanv.style.width)
pcanv.height = parseInt(pcanv.style.height)
rmenu.style.left = innerHeight - 75 + "px"
ctx.lineCap = "round"
const fanthingsrc = imgSrc("fanthing.png")
switch (getCookie("btype")) {
    case '"sm"':
        dinp.value = 78.3
        cinp.value = "#808080"
        binp.value = 0.2
        liq = false
        stinp.value = 0
        rinp.value = 5
        break
    case '"pla"':
        dinp.value = 12.5
        cinp.value = "#F0F0F0"
        binp.value = 0.8
        liq = false
        stinp.value = 0
        rinp.value = 5
        break
    case '"fb"':
        dinp.value = 12.5
        cinp.value = "#0080FF"
        binp.value = 1
        liq = false
        stinp.value = 0
        rinp.value = 5
        break
    case '"nb"':
        dinp.value = 12.5
        cinp.value = "#FF6961"
        binp.value = 0
        liq = false
        stinp.value = 0
        rinp.value = 5
        break
    case '"w"':
        dinp.value = 9.98
        cinp.value = "#004CFF"
        binp.value = 0.05
        rinp.value = 1
        vxinp.value = 300
        vyinp.value = 150
        acs.value = 1
        liq = true
        stinp.value = 72
        break
    case '"m"':
        dinp.value = 135.46
        cinp.value = "#B7B8B9"
        binp.value = 0.05
        rinp.value = 1
        vxinp.value = 300
        vyinp.value = 150
        acs.value = 1
        liq = true
        stinp.value = 72
        break
    case '"sf"':
        dinp.value = 0.35
        cinp.value = "#F9F9F9"
        binp.value = 0.1
        liq = false
        rinp.value = 5
        stinp.value = 0
        break
    case '"sp"':
        dinp.value = 1.5
        cinp.value = "#5050FF"
}
const fan1 = imgSrc("fan1.png")
const fan2 = imgSrc("fan2.png")
const bomsrc = imgSrc("bom.png")
const speedosrc = imgSrc("speedo.png")
const magsrc = imgSrc("magnet.png")
if (!localStorage.getItem("saveslot")) {
    localStorage.setItem("saveslot", 1)
}
let saveslot = parseInt(localStorage.getItem("saveslot"))
let db
const req = window.indexedDB.open("saves")
req.onerror = () => {
    console.log(req.error)
}
req.onsuccess = () => {
    db = req.result
    const transaction = db.transaction(["saves"], "readonly")
    const objectStore = transaction.objectStore("saves")

    const getRequest = objectStore.get(saveslot)

    getRequest.onsuccess = function (event) {
        const data = event.target.result
        console.log(data)
        lines = data.lines
        fans = data.fans
        valves = data.valves
        tcans = data.tcans
        magnets = Array.isArray(data.magnets) ? data.magnets : []
        polys = data.polys ? data.polys : []
        polys = data.polys.map((p) =>
            p instanceof Polygon
                ? p
                : new Polygon(
                      p.vertices,
                      p.color,
                      p.position,
                      p.angle,
                      p.angularVelocity,
                      p.velocity,
                  ),
        )
        console.log(lines)
        if (!lines) {
            lines = []
            fans = []
            valves = []
            tcans = []
            magnets = []
            polys = []
        }
        if (
            localStorage.getItem("save") &&
            localStorage.getItem("save").split(";").length == 4
        ) {
            try {
                decode(localStorage.getItem("save").toString(), 1)
            } catch (e) {
                console.log(e)
            } finally {
                localStorage.removeItem("save")
            }
        }
        if (getEl("sballsch").checked) {
            restoreFullSave(saveslot)
        }
        loading = false
    }

    getRequest.onerror = function () {
        console.error("Failed to retrieve data.")
    }
}
req.onupgradeneeded = (event) => {
    const db = event.target.result
    const objectStore = db.createObjectStore("saves", { autoIncrement: true })

    objectStore.createIndex("lines", "lines", { unique: false })
    objectStore.createIndex("fans", "fans", { unique: false })
    objectStore.createIndex("valves", "valves", { unique: false })
    objectStore.createIndex("tcans", "tcans", { unique: false })
    objectStore.createIndex("polys", "polys", { unique: false })
    objectStore.createIndex("magnets", "magnets", { unique: false })
    objectStore.transaction.oncomplete = (event) => {
        const saveObjectStore = db
            .transaction("saves", "readwrite")
            .objectStore("saves")
        saveObjectStore.add({
            lines: [],
            fans: [],
            valves: [],
            tcans: [],
            polys: [],
            magnets: [],
            speedos: [],
        })
        saveObjectStore.add({
            lines: [],
            fans: [],
            valves: [],
            tcans: [],
            polys: [],
            magnets: [],
            speedos: [],
        })
        saveObjectStore.add({
            lines: [],
            fans: [],
            valves: [],
            tcans: [],
            polys: [],
            magnets: [],
            speedos: [],
        })
        saveObjectStore.add({
            lines: [],
            fans: [],
            valves: [],
            tcans: [],
            polys: [],
            magnets: [],
            speedos: [],
        })
        saveObjectStore.add({
            lines: [],
            fans: [],
            valves: [],
            tcans: [],
            polys: [],
            magnets: [],
            speedos: [],
        })
    }
}

function toggleDisp(el) {
    const dis = getEl(el).style.display
    getEl(el).style.display = dis === "none" ? "block" : "none"
}
function logOut(out) {
    // normalize any input to a safe string before inserting into the log
    if (typeof out === "object") {
        const s = JSON.stringify(out)
        getEl("outls").innerHTML +=
            "<span>(" + new Date().getTime() + ") " + s + "</span><br><br>"
    } else {
        let s = String(out)
        // escape ampersand first to avoid double-escaping
        s = s
            .replaceAll("&", "&amp;")
            .replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;")
        getEl("outls").innerHTML +=
            "<span>(" + new Date().getTime() + ") " + s + "</span><br><br>"
    }
    //auto-scroll to bottom
    getEl("outls").scrollTop = getEl("outls").scrollHeight
    //limit to last 25 lines
    const lines = getEl("outls").getElementsByTagName("span")
    if (lines.length > 25) {
        getEl("outls").removeChild(lines[0])
    }
}
let textures = {}

function loadTex(src, name) {
    const isrc = imgSrc(src)
    textures[name] = isrc
}
loadTex("./textures/domer.png", "domer")
loadTex("./textures/bol2.png", "bol2")
loadTex("./textures/plastic.png", "plastic")
loadTex("./textures/potato.png", "potato")

saveslotinp.value = saveslot
