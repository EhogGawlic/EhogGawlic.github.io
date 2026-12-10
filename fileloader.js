function addVector(data, vec) {
    data.push(vec.x)
    data.push(vec.y)
}
const SEP = -999999
const ITEM = -999998
const preserveUiOnLoad = true

function snapshotUi() {
    return {
        x: xinp?.value,
        y: yinp?.value,
        r: rinp?.value,
        d: dinp?.value,
        vx: vxinp?.value,
        vy: vyinp?.value,
        substeps: substeps?.value,
        inf: getEl("infcheck")?.checked,
        sbreak: sbreak?.checked,
        bw: bwinp?.value,
        bh: bhinp?.value,
        ba: bainp?.value,
        bm: bmassinp?.value,
        bc: bcolinp?.value,
    }
}

function restoreUi(snap) {
    if (!snap) return
    if (xinp) xinp.value = snap.x
    if (yinp) yinp.value = snap.y
    if (rinp) rinp.value = snap.r
    if (dinp) dinp.value = snap.d
    if (vxinp) vxinp.value = snap.vx
    if (vyinp) vyinp.value = snap.vy
    if (substeps) substeps.value = snap.substeps
    const infcheck = getEl("infcheck")
    if (infcheck && snap.inf !== undefined) infcheck.checked = snap.inf
    if (sbreak && snap.sbreak !== undefined) sbreak.checked = snap.sbreak
    if (bwinp) bwinp.value = snap.bw
    if (bhinp) bhinp.value = snap.bh
    if (bainp) bainp.value = snap.ba
    if (bmassinp) bmassinp.value = snap.bm
    if (bcolinp) bcolinp.value = snap.bc
}

function encodeNewFile() {
    const data = [] //new Float32Array()
    data.push(0x0007)
    objs.forEach((obj) => {
        data.push(obj.n)
        addVector(data, obj.p)
        addVector(data, obj.v)
        addVector(data, obj.pp)
        data.push(obj.r)
        data.push(obj.w)
        data.push(obj.b)
        data.push(obj.f)
        data.push(obj.liquid ? 1 : 0)
        data.push(obj.surftens)
        data.push(...obj.c)
        data.push(obj.texture ? obj.texture.length : 0)
        if (obj.texture) {
            for (let c = 0; c < obj.texture.length; c++) {
                //c++ haha
                data.push(obj.texture.charCodeAt(c))
            }
        }
        data.push(SEP)
    })
    data.push(ITEM)
    lines.forEach((l) => {
        ///lines.push({p1:c1p,p2:c2p,w:w, m:{h:false,p:{x:0,y:0},t:0},np1:c1p,np2:c2p,s:0.05, color:HEXRGB(clinp.value),rail:{has:false,kfs:[{sp:v(67,67),ep:v(100,67)}],t:0}})

        data.push(l.p1.x)
        data.push(l.p1.y)
        data.push(l.p2.x)
        data.push(l.p2.y)
        data.push(l.w)
        data.push(l.m.h ? 1 : 0)
        data.push(l.m.p.x)
        data.push(l.m.p.y)
        data.push(l.m.t)
        addVector(data, l.np1)
        addVector(data, l.np2)
        data.push(l.s)
        if (l.color) {
            data.push(...l.color)
        } else {
            data.push(0, 0, 0)
        }
        if (l.rail) {
            data.push(l.rail.has ? 1 : 0)
            //kfs, t
            data.push(l.rail.kfs[0].sp.x)
            data.push(l.rail.kfs[0].sp.y)
            data.push(l.rail.kfs[0].ep.x)
            data.push(l.rail.kfs[0].ep.y)
            data.push(l.rail.t)
            data.push(l.rail.s || 100)
        }
        data.push(SEP)
    })
    /*fans.push({
        p:{x,y},
        s:speed,
        dir:d,
        md:dist({x,y},mp)
    }) */
    data.push(ITEM)
    fans.forEach((f) => {
        data.push(f.p.x)
        data.push(f.p.y)
        data.push(f.s)
        data.push(f.dir.x)
        data.push(f.dir.y)
        data.push(f.md)
        data.push(SEP)
    })
    data.push(ITEM)
    valves.forEach((v) => {
        // valves.push({p:{x:mx, y:my},r:parseFloat(rinp.value)*meterPixRatio,c:HEXRGB(cinp.value),o:false})
        addVector(data, v.p)
        data.push(v.r)
        data.push(...v.c)
        data.push(v.o ? 1 : 0)
        data.push(SEP)
    })
    data.push(ITEM)
    tcans.forEach((t) => {
        addVector(data, t)
    })
    data.push(ITEM)
    springs.forEach((s) => {
        //springs.push({b1,b2, l:dist(objs[b1].p, objs[b2].p)})
        data.push(s.b1)
        data.push(s.b2)
        data.push(s.l)
        data.push(SEP)
    })
    data.push(ITEM)
    if (typeof rigidbodies !== "undefined") {
        rigidbodies.forEach((rb) => {
            data.push(rb.localVerts.length)
            rb.localVerts.forEach((v) => {
                data.push(v.x)
                data.push(v.y)
            })
            data.push(rb.p.x)
            data.push(rb.p.y)
            data.push(rb.pp.x)
            data.push(rb.pp.y)
            data.push(rb.angle)
            data.push(rb.pAngle)
            data.push(rb.mass)
            data.push(rb.restitution)
            data.push(rb.friction)
            data.push(rb.static ? 1 : 0)
            if (rb.color) {
                data.push(rb.color[0], rb.color[1], rb.color[2])
            } else {
                data.push(200, 200, 200)
            }
            data.push(SEP)
        })
    }
    data.push(ITEM)
    bars.forEach((bar) => {
        data.push(bar.b1)
        data.push(bar.b2)
        data.push(bar.l)
        data.push(SEP)
    })
    data.push(ITEM)

    data.push(parseFloat(xinp.value))
    data.push(parseFloat(yinp.value))
    data.push(parseFloat(rinp.value))
    data.push(parseFloat(dinp.value))
    data.push(parseFloat(vxinp.value))
    data.push(parseFloat(vyinp.value))
    data.push(parseFloat(dinp.value))
    data.push(parseFloat(substeps.value))
    data.push(inf ? 1 : 0)
    data.push(sbreak.checked ? 1 : 0)
    const texs = Object.entries(textures)
    data.push(texs.length)
    texs.forEach((entry) => {
        const name = entry[0]
        const val = entry[1].src
        console.log(entry)

        data.push(...stringToArr(name), ...stringToArr(val))
        data.push(0x676767)
    })
    data.push(ITEM)
    magnets.forEach((mag) => {
        data.push(mag.x)
        data.push(mag.y)
    })
    data.push(255) //padding to prevent cutoff
    return data
}
function encodeNewFileBase64() {
    const bytes = new Uint8Array(new Float32Array(encodeNewFile()).buffer)
    let binary = ""
    const chunkSize = 0x8000
    for (let offset = 0; offset < bytes.length; offset += chunkSize) {
        binary += String.fromCharCode(
            ...bytes.subarray(offset, offset + chunkSize),
        )
    }
    return btoa(binary)
}
function decodeNewFileBase64(encoded) {
    let binary
    let bytes
    try {
        binary = atob(encoded)
        bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0))
    } catch {
        return false
    }
    let data
    if (bytes.byteLength % Float32Array.BYTES_PER_ELEMENT === 0) {
        data = new Float32Array(bytes.buffer)
    }
    if (!data || ![0, 1, 2, 3, 4, 5, 6].includes(data[0])) {
        const values = binary.split(",").map(Number)
        if (
            !values.length ||
            values.some((value) => !Number.isFinite(value)) ||
            ![0, 1, 2, 3, 4, 5].includes(values[0])
        )
            return false
        data = new Float32Array(values)
    }
    objs = []
    lines = []
    fans = []
    valves = []
    tcans = []
    springs = []
    bars = []
    decodeNewFile(data.buffer)
    return true
}
function restoreFullSave(slot) {
    const encoded = localStorage.getItem(`fullsave${slot}`)
    if (!encoded) return false
    return decodeNewFileBase64(encoded)
}
function downloadFile(arr) {
    const url = URL.createObjectURL(
        new Blob([new Float32Array(arr)], { type: "application/octet-stream" }),
    )
    console.log(url)
    const a = document.createElement("a")
    a.href = url
    a.download = savename.value + ".psv"
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
}
function downloadMatFile(arr) {
    const url = URL.createObjectURL(
        new Blob([arr], { type: "application/octet-stream" }),
    )
    console.log(url)
    const a = document.createElement("a")
    a.href = url
    a.download = savename.value + ".pms"
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
}
/**
 *
 * @param {ArrayBuffer} arr
 */
function decodeNewFile(data) {
    const uiSnap = preserveUiOnLoad ? snapshotUi() : null
    const arr = Array.from(new Float32Array(data))
    let idx = 1
    if (typeof rbClear === "function") {
        rbClear()
    }
    if (
        arr[0] == 0 ||
        arr[0] == 0x0001 ||
        arr[0] == 0x0002 ||
        arr[0] == 0x0003 ||
        arr[0] == 0x0004 ||
        arr[0] == 0x0005 ||
        arr[0] == 0x0006 ||
        arr[0] == 0x0007
    ) {
        {
            const ballsEnd = arr.indexOf(ITEM, idx)
            const balls = arr.slice(idx, ballsEnd)
            idx = ballsEnd + 1
            let ballReadArr = [[]]
            let last = ballReadArr[0]
            for (let i = 0; i < balls.length; i++) {
                if (balls[i] == SEP) {
                    ballReadArr.push([])
                    last = ballReadArr[ballReadArr.length - 1]
                } else {
                    last.push(balls[i])
                }
            }

            ballReadArr.pop()
            ballReadArr.forEach((b) => {
                const nb = new Obj(
                    b[1],
                    b[2],
                    b[7],
                    [b[13], b[14], b[15]],
                    b[8],
                    b[3] / (meterPixRatio / targetRate),
                    b[4] / (meterPixRatio / targetRate),
                    b[9],
                    b[11] == 1 ? true : false,
                    b[12],
                    b[10],
                )
                if (arr[0] >= 0x0004) {
                    const texlen = b[16]
                    let tex = ""
                    for (let tc = 0; tc < texlen; tc++) {
                        const char = String.fromCharCode(b[17 + tc])
                        tex += char
                    }
                    nb.texture = tex.length ? tex : null
                }
                objs.push(nb)
            })
        }
        {
            const linesEnd = arr.indexOf(ITEM, idx)
            const linesData = arr.slice(idx, linesEnd)
            idx = linesEnd + 1

            let lineReadArr = [[]]
            let last = lineReadArr[0]
            for (let i = 0; i < linesData.length; i++) {
                if (linesData[i] == SEP) {
                    lineReadArr.push([])
                    last = lineReadArr[lineReadArr.length - 1]
                } else {
                    last.push(linesData[i])
                }
            }
            lineReadArr.pop()
            lineReadArr.forEach((l) => {
                if (arr[0] < 0x0003) {
                    lines.push({
                        p1: vec(l[0], l[1]),
                        p2: vec(l[2], l[3]),
                        w: l[4],
                        m: {
                            h: l[5] == 1 ? true : false,
                            p: vec(l[6], l[7]),
                            t: l[8],
                        },
                        np1: vec(l[9], l[10]),
                        np2: vec(l[11], l[12]),
                        s: l[13],
                        color: [l[14], l[15], l[16]],
                        rail: {
                            has: false,
                            kfs: [{ sp: v(67, 67), ep: v(100, 67) }],
                            t: 0,
                            s: 100,
                        },
                    })
                } else {
                    lines.push({
                        p1: vec(l[0], l[1]),
                        p2: vec(l[2], l[3]),
                        w: l[4],
                        m: {
                            h: l[5] == 1 ? true : false,
                            p: vec(l[6], l[7]),
                            t: l[8],
                        },
                        np1: vec(l[9], l[10]),
                        np2: vec(l[11], l[12]),
                        s: l[13],
                        color: [l[14], l[15], l[16]],
                        rail: {
                            has: l[17] == 1 ? true : false,
                            kfs: [
                                {
                                    sp: vec(l[18], l[19]),
                                    ep: vec(l[20], l[21]),
                                },
                            ],
                            t: l[22],
                            s: l[23],
                        },
                    })
                }
            })
        }
        {
            const fansEnd = arr.indexOf(ITEM, idx)
            const fdata = arr.slice(idx, fansEnd)
            idx = fansEnd + 1

            let fanReadArr = [[]]
            let last = fanReadArr[0]
            for (let i = 0; i < fdata.length; i++) {
                if (fdata[i] == SEP) {
                    fanReadArr.push([])
                    last = fanReadArr[fanReadArr.length - 1]
                } else {
                    last.push(fdata[i])
                }
            }
            fanReadArr.pop()
            fanReadArr.forEach((f) => {
                fans.push({
                    p: { x: f[0], y: f[1] },
                    s: f[2],
                    dir: { x: f[3], y: f[4] },
                    md: f[5],
                })
            })
            //good enough lets 𝙣𝙤𝙩 stop
        }
        {
            const valvesEnd = arr.indexOf(ITEM, idx)
            const vdata = arr.slice(idx, valvesEnd)
            idx = valvesEnd + 1

            let valveReadArr = [[]]
            let last = valveReadArr[0]
            for (let i = 0; i < vdata.length; i++) {
                if (vdata[i] == SEP) {
                    valveReadArr.push([])
                    last = valveReadArr[valveReadArr.length - 1]
                } else {
                    last.push(vdata[i])
                }
            }
            valveReadArr.pop()
            valveReadArr.forEach((v) => {
                valves.push({
                    p: { x: v[0], y: v[1] },
                    r: v[2],
                    c: [v[3], v[4], v[5]],
                    o: v[6] == 1 ? true : false,
                })
            })
        }
        {
            const trashEnd = arr.indexOf(ITEM, idx)
            const tdata = arr.slice(idx, trashEnd)
            idx = trashEnd + 1

            let trashReadArr = [[]]
            let last = trashReadArr[0]
            for (let i = 0; i < tdata.length; i++) {
                if (tdata[i] == SEP) {
                    trashReadArr.push([])
                    last = trashReadArr[trashReadArr.length - 1]
                } else {
                    last.push(tdata[i])
                }
            }
            trashReadArr.pop()
            trashReadArr.forEach((v) => {
                tcans.push(vec(v[0], v[1]))
            })
        }
        {
            const springEnd = arr.indexOf(ITEM, idx)
            const sdata = arr.slice(idx, springEnd)
            idx = springEnd + 1

            let springReadArr = [[]]
            let last = springReadArr[0]
            for (let i = 0; i < sdata.length; i++) {
                if (sdata[i] == SEP) {
                    springReadArr.push([])
                    last = springReadArr[springReadArr.length - 1]
                } else {
                    last.push(sdata[i])
                }
            }
            springReadArr.pop()
            springReadArr.forEach((s) => {
                springs.push({ b1: s[0], b2: s[1], l: s[2] })
            })
        }
    }
    if (arr[0] >= 0x0005) {
        const rbEnd = arr.indexOf(ITEM, idx)
        const rbdata = arr.slice(idx, rbEnd)
        idx = rbEnd + 1
        let rbReadArr = [[]]
        let last = rbReadArr[0]
        for (let i = 0; i < rbdata.length; i++) {
            if (rbdata[i] == SEP) {
                rbReadArr.push([])
                last = rbReadArr[rbReadArr.length - 1]
            } else {
                last.push(rbdata[i])
            }
        }
        rbReadArr.pop()
        rbReadArr.forEach((r) => {
            if (r.length < 1) return
            const vlen = r[0]
            let ofs = 1
            const verts = []
            for (let i = 0; i < vlen; i++) {
                verts.push({ x: r[ofs], y: r[ofs + 1] })
                ofs += 2
            }
            const p = { x: r[ofs], y: r[ofs + 1] }
            ofs += 2
            const pp = { x: r[ofs], y: r[ofs + 1] }
            ofs += 2
            const angle = r[ofs]
            ofs += 1
            const pAngle = r[ofs]
            ofs += 1
            const mass = r[ofs]
            ofs += 1
            const restitution = r[ofs]
            ofs += 1
            const friction = r[ofs]
            ofs += 1
            const stat = r[ofs] == 1
            ofs += 1
            const col = [r[ofs], r[ofs + 1], r[ofs + 2]]
            const body = rbAddBody(verts, p, {
                mass,
                restitution,
                friction,
                color: col,
                static: stat,
            })
            body.pp = pp
            body.angle = angle
            body.pAngle = pAngle
            body.updateWorldVerts()
        })
    }
    if (arr[0] >= 0x0006) {
        const barsEnd = arr.indexOf(ITEM, idx)
        const barData = arr.slice(idx, barsEnd)
        idx = barsEnd + 1
        let barReadArr = [[]]
        let last = barReadArr[0]
        for (let i = 0; i < barData.length; i++) {
            if (barData[i] == SEP) {
                barReadArr.push([])
                last = barReadArr[barReadArr.length - 1]
            } else {
                last.push(barData[i])
            }
        }
        barReadArr.pop()
        barReadArr.forEach((bar) => {
            if (bar.length >= 3) {
                bars.push({ b1: bar[0], b2: bar[1], l: bar[2] })
            }
        })
    }
    if (arr[0] < 0x0005 && typeof logOut === "function") {
        logOut(
            "Note: This save version doesn't include rigidbodies. Resave with the latest version to keep boxes.",
        )
    }
    if (arr[0] >= 0x0001) {
        const metaEnd = arr.indexOf(ITEM, idx)
        const mdata = arr.slice(idx, metaEnd)
        idx = metaEnd + 1
        xinp.value = mdata[0]
        yinp.value = mdata[1]
        rinp.value = mdata[2]
        dinp.value = mdata[3]
        vxinp.value = mdata[4]
        vyinp.value = mdata[5]
        dinp.value = mdata[6]
        if (mdata[7]) {
            substeps.value = mdata[7]
        }
        if (mdata[8] !== null && mdata[8] !== undefined) {
            inf = mdata[8] == 1 ? true : false
            getEl("infcheck").checked = inf
        } else {
            objs.forEach((o) => {
                if (o.p.y > 500 * meterPixRatio) {
                    inf = true
                    getEl("infcheck").checked = true
                }
            })
        }
        if (arr[0] >= 0x0002) {
            sbreak.checked = mdata[9] == 1 ? true : false
        }
        if (arr[0] >= 0x0004) {
            const len = mdata[10]
            console.log(len)
            let finTex = 0
            const texturess = mdata.slice(11, mdata.length - 1)

            let texReadArr = [[]]
            let last = texReadArr[0]
            for (let i = 0; i < texturess.length; i++) {
                if (texturess[i] == 0x676767) {
                    texReadArr.push([])
                    last = texReadArr[texReadArr.length - 1]
                } else {
                    last.push(texturess[i])
                }
            }
            texReadArr.forEach((tex) => {
                const arr1 = tex.slice(0, tex.indexOf(0x6767))
                const arr2 = tex.slice(tex.indexOf(0x6767) + 1)
                const str1 = arrToString(arr1)
                const str2 = arrToString(arr2)
                console.log(str1, str2)
                loadTex(str2, str1)
            })
        }
        if (arr[0] >= 0x0007) {
            // whatever
            // TODO: Add magnet saving
        }
    }
    if (preserveUiOnLoad) {
        restoreUi(uiSnap)
    }
}
async function listDirectory(path) {
    /*const resp = await fetch(path)
    const text = await resp.text()
    const parser = new DOMParser()
    const doc = parser.parseFromString(text, "text/html")
    const links = Array.from(doc.querySelectorAll("a"))
    return links.map(a=>a.getAttribute("href"))*/
    return [
        "something",
        "",
        "",
        "things/person",
        "things/blob",
        "things/irdk ngl",
        "things/biridige",
    ]
}
let curtexurl = ""
function encodeMaterialFile() {
    const buf = new ArrayBuffer(10 + 256) // 10 bytes color,density,bounciness,etc + 256 texture url
    const view = new DataView(buf)
    let offset = 0
    view.setFloat16(offset, parseFloat(rinp.value))
    offset += 2
    view.setFloat16(offset, parseFloat(dinp.value))
    offset += 2
    view.setFloat16(offset, parseFloat(binp.value))
    offset += 2
    const color = HEXRGB(cinp.value)
    view.setUint8(offset, color[0])
    offset += 1
    view.setUint8(offset, color[1])
    offset += 1
    view.setUint8(offset, color[2])
    offset += 1
    view.setUint8(offset, liq ? 1 : 0)
    offset += 1
    const url = prompt("Enter texture URL (max 256 characters):", "")
    if (url !== null) {
        curtexurl = url
        for (let i = 0; i < 256; i++) {
            const charCode = i < url.length ? url.charCodeAt(i) : 0
            view.setUint8(offset, charCode)
            offset += 1
        }
    }
    return buf
}
function decodeMaterialFile(buf) {
    const view = new DataView(buf)
    let offset = 0
    rinp.value = view.getFloat16(offset)
    offset += 2
    dinp.value = view.getFloat16(offset)
    offset += 2
    binp.value = view.getFloat16(offset)
    offset += 2
    const col = [
        view.getUint8(offset),
        view.getUint8(offset + 1),
        view.getUint8(offset + 2),
    ]
    offset += 3
    cinp.value = RGBHEX(col[0], col[1], col[2])
    liq = view.getUint8(offset) == 1 ? true : false
    offset += 1
    let url = ""
    for (let i = 0; i < 256; i++) {
        const charCode = view.getUint8(offset)
        if (charCode !== 0) {
            url += String.fromCharCode(charCode)
        }
        offset += 1
    }
    if (url.length > 0) {
        logOut("Texture URL: " + url)
        const tn = Math.random().toString()
        loadTex(url, tn)
        objs.forEach((o) => {
            o.texture = tn
        })
    }
}
