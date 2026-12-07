function fmt(num) {
    return Number(num.toFixed(1)); 
}

const thebutton = document.getElementById("theButton")
const juicelbl = document.getElementById("joos")
const fjuicelbl = document.getElementById("fjoos")
let juice = 0
let wine = 0
const upgrades = [
    {
        name: "Potatoes",
        desc: "mmm starchy starchy (actual explanation: they go in the hidden mouth hole of <strong>The Button</strong> and <strong>The Button</strong> gets food and makes juice?)",
        cost: 20,
        value: 1,
        lvl: 0,
        type: "mult",
        step: 1.5
    },
    {
        name: "kitty!",
        desc: "My nonexistent catdspoooooooooooooooooolo'[ppppj stepped on my keybasdccccccccccccccdpppppppppppppppp *ahem* keyboard///////////////",
        cost: 100,
        value: 0,
        lvl: 0,
        type: "auto",
        step: 1
    },
    {
        name: "ghoooostttssss",
        desc: "ooooooooothey're here when you're notoooooooooooooo",
        cost: 500,
        value: 0,
        lvl: 0,
        type: "offline"
    },
    {
        name: "2-[carbamimidoyl(methyl)amino]acetic acid",
        desc: "2-[carbamimidoyl(methyl)amino]acetic acid is creatine. 2-[carbamimidoyl(methyl)amino]acetic acid is a steroid. 2-[carbamimidoyl(methyl)amino]acetic acid makes people very strong.",
        cost: 1500,
        value: 1,
        lvl: 0,
        type: "mult",
        step: 4
    },
    {
        name: "Time and barrels",
        desc: "the button creates grape juice and you put it in barrels for a long time (sped up by the power of, uh, idk)",
        cost: 50000,
        value: 0,
        lvl: 0,
        type: "wine",
        step: 2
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
getMult()
function updAuto(){

    if (autoint) clearInterval(autoint)
    if (auto) autoint = setInterval(()=>{
        thebutton.click()
    },1000/auto)
}
function updBtns(){
    upgrades.forEach((upg, ind)=>{
        const btn = document.getElementById("upg-"+ind)
        if (juice < upg.cost){
            btn.classList.add("disabled")
        } else {
            btn.classList.remove("disabled")
        }

    })
}
function addClkAmt(e){
    const mx = e.clientX + 20
    const my = e.clientY - 20
    const disp = document.createElement("div")
    disp.classList.add("clickamt")
    disp.style.top = my + "px"
    disp.style.left = mx + "px"
    disp.innerText = "+" + fmt(mult) + "🧃"
    document.body.appendChild(disp)
    setTimeout(()=>{
        disp.remove()
    }, 300)
}

upgrades.forEach((upg, ind)=>{
    const btn = document.getElementById("upg-"+ind)
    const cost = document.getElementById("u"+ind+"c")
    const lvl = document.getElementById("u"+ind+"l")
    const vl = document.getElementById("u"+ind+"m")
    
    btn.addEventListener("click", ()=>{
        if (juice < upg.cost) return
        
        if (upg.type == "mult"){
            juice -= upg.cost
            upg.value = fmt(upg.value * upg.step)
            upg.cost = fmt(upg.cost * upg.step*1.066667)
            upg.lvl++
        }
        
        if (upg.type == "wine"){
            juice -= upg.cost
            upg.value = fmt(upg.value * upg.step)
            upg.cost = fmt(upg.cost * upg.step*1.066667)
            upg.lvl++
        }
        if (upg.type == "auto"){
            juice -= upg.cost
            upg.value = fmt(upg.value + upg.step)
            upg.cost = fmt(upg.cost * (upg.step + 1))
            upg.lvl++
            updAuto()
        }
        cost.innerText = fmt(upg.cost)
        lvl.innerText = upg.lvl
        vl.innerText = fmt(upg.value)
        juicelbl.innerText = fmt(juice)
        getMult()
        updBtns()
    })
})

thebutton.addEventListener("click", (e)=>{
    juice = fmt(juice + mult)
    wine = fmt(wine + wmult*0.01)
    
    juicelbl.innerText = fmt(juice)
    fjuicelbl.innerText = fmt(wine)
    
    addClkAmt(e)
    updBtns()
})
updBtns()
