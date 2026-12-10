try{
function fmt(num) {
    return Number(num.toFixed(1)); 
}
function fmt2(num) {
    return Number(num.toFixed(3)); 
}
const suffixes = [
    "","k","m","b","t","qd","qi","sx","sp","oc","no","dc","udc","ddc","tdc","qdc","qidc","sxdc","spdc"
]
function applySuffix(num){ // works on everything except larger than 999.999...spdc or smaller than 0/negative
    let fnum = num
    let suf = ""
    let i = 0
    while (fnum >= 1000){
        i++
        fnum *= 0.001
    }
    const dec = fnum.toFixed(2)
    return dec+suffixes[i]
}
const thebutton = document.getElementById("theButton")
const juicelbl = document.getElementById("joos")
const fjuicelbl = document.getElementById("fjoos")
let juice = 0
let wine = 0
let genWine = 0

var barrel = {
    capacity: 1000000,
    in: 0,
    out: 0,
    speed: 100
}
let upgrades = [
    {
        name: "Potatoes",
        desc: "mmm starchy starchy (actual explanation: they go in the hidden mouth hole of <strong>The Button</strong> and <strong>The Button</strong> gets food and makes juice?)",
        cost: 20,
        value: 1,
        lvl: 0,
        type: "mult",
        step: 0.5,
        wine: 0,
        max: 100
    },
    {
        name: "kitty!",
        desc: "My nonexistent catdspoooooooooooooooooolo'[ppppj stepped on my keybasdccccccccccccccdpppppppppppppppp *ahem* keyboard///////////////",
        cost: 100,
        value: 0,
        lvl: 0,
        type: "auto",
        step: 1,
        wine: 0,
        max:50
    },
    {
        name: "ghoooostttssss",
        desc: "ooooooooothey're here when you're notoooooooooooooo",
        cost: 500,
        value: 0,
        lvl: 0,
        type: "offline",
        wine: 0,
        step: 0.5,
        max: 6
    },
    {
        name: "2-[carbamimidoyl(methyl)amino]acetic acid",
        desc: "2-[carbamimidoyl(methyl)amino]acetic acid is creatine. 2-[carbamimidoyl(methyl)amino]acetic acid is a steroid. 2-[carbamimidoyl(methyl)amino]acetic acid makes people very strong.",
        cost: 1500,
        value: 1,
        lvl: 0,
        type: "mult",
        step: 2,
        wine: 0,
        max: 100
    },
    {
        name: "Time and barrels",
        desc: "the button creates grape juice and you put it in barrels for a long time (sped up by the power of, uh, idk)",
        cost: 50000,
        value: 0,
        lvl: 0,
        type: "wine",
        step: 1,
        wine:0,
        max: 30
    },
    {
        name: "khaby lame mechanismmmmmmmmm",
        desc: "overclocked khaby lame mechanism that you put next to <strong>The Button</strong> and he clicks it very fast",
        cost: 500,
        value: 0,
        lvl: 0,
        type: "auto",
        step: 5,
        wine: 1,
        max: 50
    },
    {
        name: "addiction",
        desc: "wE lIeK aLkOh0l!!1!!1!!1",
        cost: 10000000,
        value: 1,
        lvl: 0,
        type: "mult",
        step: 0.5,
        wine:1,
        max: 50
    },
    {
        name: "chicken wings",
        desc: "genuinely dont know but it makes your barrel make wine faster",
        cost: 500000,
        value: 1,
        lvl: 0,
        type: "wspd",
        step: 0.5,
        wine: 1,
        max: 50
    },
    {
        name: "enlargement",
        desc: "increases barrel capacity",
        cost: 500000,
        value: 1,
        lvl: 0,
        type: "wcap",
        step: 0.5,
        wine: 1,
        max: 50
    },
    {
        name: "ӯହ쎅⩹ᩇౌᚏডⴑࣈ",
        desc: "alien tech",
        cost: 10000000,
        value: 1,
        lvl: 0,
        type: "wspd",
        step: 1,
        wine: 1,
        max: 50
    },
    {
        name: "sssdfg",
        desc: "scientists discover the <b>Hi</b>",
        cost: 500000000,
        value: 1,
        lvl: 0,
        type: "mult",
        step: 1,
        wine: 0,
        max: 50
    },
    {
        name: "rich people",
        desc: "they like wine",
        cost: 5000000,
        value: 1,
        lvl: 0,
        type: "mult",
        step: 1,
        wine: 2,
        max: 50
    },
    {
        name: "it's bigger on the inside!",
        desc: "increases barrel capacity (1)",
        cost: 10000000,
        value: 1,
        lvl: 0,
        type: "wcap",
        step: 1,
        wine: 2,
        max: 50
    },
    {
        name: "the <strong>Flash</strong>",
        desc: "they call me the flashidoodledoo",
        cost: 10000000000,
        value: 1,
        lvl: 0,
        type: "wspd",
        step: 1,
        wine: 2,
        max: 50
    },
    {
        name: "bob",
        desc: "so the thing about him is that he is one of one but he kind of multiplies your juice by 10x once",
        cost: 50000000000000,
        value: 1,
        lvl: 0,
        type: "mult",
        step: 9,
        wine: 0,
        max: 1
    },
    {
        name: "freedom",
        desc: "Go ahead, there's no cap",
        cost: 1000000000000,
        value: 1,
        lvl: 0,
        type: "mult",
        step: 2,
        wine: 0,
        max: 100000
    },
    {
        name: "bert",
        desc: "bob again but his pal bert",
        cost: 5000000000000000,
        value: 1,
        lvl: 0,
        type: "mult",
        step: 9,
        wine: 0,
        max: 1
    }
]

let mult = 1
let wmult = 0
let auto = 0
let autoint
function getMult(){
    const mults = upgrades.filter(upg => upg.type == "mult").map(upg=>upg.value)
    let out = 1
    mults.forEach(multu=>{
        out *= multu
    })
    mult = out
    const wmults = upgrades.filter(upg => upg.type == "wspd").map(upg=>upg.value)
    out = 1
    wmults.forEach(multu=>{
        out *= multu
    })
    barrel.speed = out * 100
    const wmults2 = upgrades.filter(upg => upg.type == "wcap").map(upg=>upg.value)
    out = 1
    wmults2.forEach(val=>{
        out *= val
    })
    barrel.capacity = 1000000 * out
    const fmults = upgrades.filter(upg => upg.type == "wine").map(upg=>upg.value)
    out = 1
    fmults.forEach(multu=>{
        out *= multu
    })
    wmult = out
    const autos = upgrades.filter(upg => upg.type == "auto").map(upg=>upg.value)
    let autovt = 0
    autos.forEach(autov=>{
        autovt+=autov
    })
    auto=autovt
}
function randBtnPos(){
    const bb = thebutton.getBoundingClientRect()
    const ty = bb.top
    const tx = bb.left
    const wid = bb.width
    const hei = bb.height
    const midx = tx+wid*0.5
    const midy = ty+hei*0.5
    const rad = (wid+hei)*0.25
    const ang = Math.random()*2*Math.PI
    const radial = Math.random()*rad
    const fx = Math.cos(ang)*radial+midx
    const fy = Math.sin(ang)*radial+midy
    return {x:fx,y:fy}
}
function updAuto(){

    if (autoint) clearInterval(autoint)
    if (auto) autoint = setInterval(()=>{
        thebutton.click()
        thebutton.classList.add('clicking')
        setTimeout(() => {
            thebutton.classList.remove('clicking')
        }, 500/auto)
    },1000/auto)
    if (auto==0.5) autoint = setInterval(()=>{
        thebutton.click()
        thebutton.classList.add('clicking')
        setTimeout(() => {
            thebutton.classList.remove('clicking')
        }, 1000)
    },500)
}
function updBtns(full=false){
    upgrades.forEach((upg, ind)=>{
        const btn = document.getElementById("upg-"+ind)
        if ((upg.wine == 1 ? wine < upg.cost : upg.wine==0 ? juice < upg.cost : barrel.out < upg.cost) || upg.lvl >= upg.max){
            btn.classList.add("disabled")
            if (upg.lvl >= upg.max) {
                const cost = document.getElementById("u"+ind+"c")
                const lvl = document.getElementById("u"+ind+"l")
                cost.innerText = "MAXED"
                lvl.innerText = "MAXED"
            }
        } else {
            btn.classList.remove("disabled")
        }
        if (full){
            
            const cost = document.getElementById("u"+ind+"c")
            const lvl = document.getElementById("u"+ind+"l")
            const vl = document.getElementById("u"+ind+"m")
            cost.innerText = applySuffix(upg.cost)
            lvl.innerText = applySuffix(upg.lvl)
            vl.innerText = applySuffix(upg.value)
            if (upg.lvl >= upg.max) {
                cost.innerText = "MAXED"
                lvl.innerText = "MAXED"
            }
        }
    })
}
function addClkAmt(e){
    
    let mx = e.clientX + 20
    let my = e.clientY - 20
    if (mx == 20 && my == -20){
        const {x,y} = randBtnPos()
        mx = x
        my = y
    }
    const disp = document.createElement("div")
    disp.classList.add("clickamt")
    disp.style.top = my + "px"
    disp.style.left = mx + "px"
    disp.innerText = "+" + applySuffix(fmt(mult)) + "🧃"
    document.body.appendChild(disp)
    setTimeout(()=>{
        disp.remove()
    }, 1000)
}
function save(){
    const saving = JSON.stringify({
        juice,
        wine,
        genWine,
        barrel,
        upgrades,
        lastSaved: Date.now()
    })
    localStorage.setItem("save", saving)
}
function load(){
    try{
        const saved = localStorage.getItem("save")
        if (!saved) return
        const sobj = JSON.parse(saved)
        juice = sobj.juice
        wine = sobj.wine
        if (sobj.genWine) genWine = sobj.genWine
        if (sobj.barrel) barrel = sobj.barrel
        sobj.upgrades.forEach((savedUpg, ind) => {
            if (upgrades[ind]) {
                Object.assign(upgrades[ind], savedUpg)
            }
        })
        getMult()
        updAuto()
        updBtns(true)
        juicelbl.innerText = applySuffix(fmt(juice))
        fjuicelbl.innerText = applySuffix(fmt(wine))
        const offlineUpg = upgrades.find(u => u.type === "offline")
        const maxHours = offlineUpg ? offlineUpg.value : 0
    
        if (sobj.lastSaved && maxHours > 0) {
            const maxSeconds = maxHours * 3600
            const secondsOffline = Math.min(maxSeconds, Math.max(0, (Date.now() - sobj.lastSaved) / 5000))
            if (auto > 0) {
                const totalClicks = auto * secondsOffline;
                juice = fmt(juice + fmt(totalClicks * mult));
                wine = fmt2(wine + fmt2(totalClicks * (wmult * 0.01 * mult)))
            }
            if (barrel.in > 0) {
                const actualProcessed = Math.min(barrel.in, barrel.speed * 50 * secondsOffline)
                barrel.in -= actualProcessed
                barrel.out += actualProcessed
            }
        }
    }catch(e){alert(e)}
}
upgrades.forEach((upg, ind)=>{
    const btn = document.getElementById("upg-"+ind)
    const cost = document.getElementById("u"+ind+"c")
    const lvl = document.getElementById("u"+ind+"l")
    const vl = document.getElementById("u"+ind+"m")
    
    btn.addEventListener("click", ()=>{
        if (!upg.wine && juice < upg.cost) return
        if (upg.wine == 1 && wine < upg.cost) return
        if (upg.wine == 2 && barrel.out < upg.cost) return
        if (upg.lvl >= upg.max) return
        if (!upg.wine) juice -= upg.cost
        if (upg.wine==1) wine -= upg.cost
        if (upg.wine==2) barrel.out -= upg.cost
        if (upg.type == "mult"){
            upg.value = fmt(upg.value + upg.step)
            upg.cost = fmt(upg.cost * 1.25)
            upg.lvl++
        }
        
        if (upg.type == "wspd" | upg.type == "wcap"){
            upg.value = fmt(upg.value + upg.step)
            upg.cost = fmt(upg.cost * 1.25)
            upg.lvl++
        }
        
        if (upg.type == "wine"){
            upg.value = upg.value == 0 ? 1 : fmt(upg.value + upg.step)
            upg.cost = fmt(upg.cost * 1.5)
            upg.lvl++
        }
        if (upg.type == "auto"){
            upg.value = fmt(upg.value + upg.step)
            upg.cost = fmt(upg.cost * 1.25)
            upg.lvl++
            updAuto()
        }
        if (upg.type == "offline"){
            upg.value = fmt(upg.value + upg.step)
            upg.cost = fmt(upg.cost * 10)
            upg.lvl++
            localStorage.setItem("offline", upg.value)
        }
        cost.innerText = applySuffix(fmt(upg.cost))
        lvl.innerText = applySuffix(upg.lvl)
        vl.innerText = applySuffix(fmt(upg.value))
        juicelbl.innerText = applySuffix(fmt(juice))
        fjuicelbl.innerText = applySuffix(fmt2(wine))
        getMult()
        updBtns()
    })
})

thebutton.addEventListener("click", (e)=>{
    juice = fmt(juice + mult)
    wine = fmt2(wine + wmult*0.01*mult)
    
    juicelbl.innerText = applySuffix(fmt(juice))
    fjuicelbl.innerText = applySuffix(fmt2(wine))
    
    addClkAmt(e)
    updBtns()
})
updBtns()
window.addEventListener("beforeunload", (e)=>{
    save()
})
setInterval(save, 10000)
//wine!!!
//why am i excited im not even 16 yet

const ebcap = document.getElementById("bcap")
const boutspan = document.getElementById("boutspan")
const add10btn = document.getElementById("add10pbtn")
const add50btn = document.getElementById("add50pbtn")
setInterval(()=>{
    const available = Math.min(barrel.speed,barrel.in)
    barrel.out += available
    barrel.in -= available
    const pct = barrel.in/barrel.capacity*100
    ebcap.style.width = Math.floor(pct*10)*0.1 + "%"
    boutspan.innerText = applySuffix(fmt(barrel.out))
}, 20) //50hz
add10btn.addEventListener("click", ()=>{
    const wanted = juice * 0.1
    const available = barrel.capacity-barrel.in
    const actual = Math.min(wanted, available)
    juice -= actual
    juice = fmt(juice)
    barrel.in += actual
})

load()

getMult()



}catch(e){alert(e)}