initWebGPU().then(() => {
    gpuLoaded = true
})
function applyMagneticForces() {
    const magneticAccelerations = objs.map(() => ({ x: 0, y: 0 }))
    const addMagneticForce = (index, force) => {
        const obj = objs[index]
        const denominator = obj.w * 2 * obj.r
        if (!Number.isFinite(denominator) || denominator <= 0) return
        const scale = 100000 / denominator
        magneticAccelerations[index].x += force.x * scale
        magneticAccelerations[index].y += force.y * scale
    }

    objs.forEach((obj, index) => {
        obj.magnetism *= 0.98
        magnets.forEach((mag) => {
            const d = dist(obj.p, mag)
            const isMagnetic =
                obj.c &&
                obj.c[0] === obj.c[1] &&
                obj.c[1] === obj.c[2] &&
                obj.c[0] < 240
            if (d < 200 && d > 0 && isMagnetic) {
                obj.magnetism = Math.max(obj.magnetism, 1 - d / 200)
                const contactDistance = obj.r + 32
                if (d > contactDistance) {
                    const radial = norm(subVec(mag, obj.p))
                    const strength = 1000 / d ** 2
                    addMagneticForce(index, multVecCon(radial, strength))
                }
            }
        })
    })

    for (let firstIndex = 0; firstIndex < objs.length; firstIndex++) {
        const first = objs[firstIndex]
        if (first.magnetism <= 0) continue
        for (
            let secondIndex = firstIndex + 1;
            secondIndex < objs.length;
            secondIndex++
        ) {
            const second = objs[secondIndex]
            if (second.magnetism <= 0) continue
            const d = dist(first.p, second.p)
            if (d === 0) continue
            const distance = Math.max(d, first.r + second.r)
            const direction = norm(subVec(second.p, first.p))
            const strength =
                (500 * first.magnetism * second.magnetism) / distance ** 2
            const force = multVecCon(direction, strength)
            addMagneticForce(firstIndex, force)
            addMagneticForce(secondIndex, multVecCon(force, -1))
        }
    }

    const maxMagneticAcceleration = 5
    for (let i = 0; i < objs.length; i++) {
        const acceleration = magneticAccelerations[i]
        const magnitude = Math.hypot(acceleration.x, acceleration.y)
        if (magnitude > maxMagneticAcceleration) {
            const scale = maxMagneticAcceleration / magnitude
            acceleration.x *= scale
            acceleration.y *= scale
        }
        objs[i].a = addVec(objs[i].a, acceleration)
    }
}

let a = 0
let t = 0
let tsl = 0.1
setInterval(() => {
    setCloudData()
    saveData(getEl("infcheck").checked ? "true" : "", "infspace")
}, sps.value * 1000)
async function run() {
    getEl("main").style.display = "block"
    const div = getEl("lrt")
    const r = (t * 200) / 60
    div.style.webkitTransform = "rotate(" + r + "deg)"
    div.style.mozTransform = "rotate(" + r + "deg)"
    div.style.msTransform = "rotate(" + r + "deg)"
    div.style.oTransform = "rotate(" + r + "deg)"
    div.style.transform = "rotate(" + r + "deg)"
    if (loading && gpuLoaded) {
    } else {
        tsl += Math.sin((tsl / targetRate) * Math.PI * 0.5) * 3 + 0.35
        if (tsl >= targetRate) {
            getEl("lbg").style.display = "none"
            getEl("lrt").style.display = "none"
            getEl("loadingdiv").style.display = "none"
        } else {
            const d = getEl("loadingdiv")
            d.style.top = tsl * (innerHeight / targetRate) + "px"
        }
    }
    t++
    const ft = (thisLoop = Date.now()) - lastLoop
    frameTime += (ft - frameTime) / filterS
    lastLoop = thisLoop
    pfps = fps
    fps = (1000 / frameTime).toFixed(1)
    fpsEl.innerText = fps + " FPS"

    /*if (Math.round(fps/5)!==Math.round(pfps/5)){
        for (let i = 0 i < objs.length i++){
            const mb = targetRate/fps
            const o = objs[i]
            o.vx = multVecCon(o.vx, mb)
            o.pp = subVec(o.p, o.vx)
        }
    }*/

    for (let i = 0; i < ms; i++) {
        if (autoc.checked && (!paused || ceinp.checked)) {
            if (a >= parseInt(acs.value)) {
                for (let i = 0; i < parseInt(swi.value); i++) {
                    addObj(
                        parseFloat(xinp.value) * meterPixRatio,
                        parseFloat(yinp.value) * meterPixRatio +
                            parseFloat(rinp.value) * meterPixRatio * i * 4,
                        parseFloat(rinp.value) * meterPixRatio,
                        parseFloat(binp.value),
                        HEXRGB(cinp.value),
                        parseFloat(vxinp.value) * meterPixRatio,
                        parseFloat(vyinp.value) * meterPixRatio,
                        parseFloat(winp.value),
                    )
                }
                a = 0
            }
            a++
        }
        ctx.clearRect(0, 0, innerHeight, innerHeight)
        let dqueue = []
        springs.forEach((rope) => {
            const b1 = objs[rope.b1]
            const b2 = objs[rope.b2]
            ctx.strokeStyle = "yellow"
            ctx.lineWidth = 2
            ctx.beginPath()
            ctx.moveTo(b1.p.x + emv.x, b1.p.y + emv.y)
            ctx.lineTo(b2.p.x + emv.x, b2.p.y + emv.y)
            ctx.stroke()
            ctx.lineWidth = 1
        })
        if (!paused) applyMagneticForces()

        if (!paused) stepFlip(objs)
        objs.forEach((obj) => {
            if (!paused) {
                if (!disfans) {
                    for (let i = 0; i < fans.length; i++) {
                        const f = fans[i]
                        const p2 = addVec(f.p, f.dir)
                        const d =
                            ((obj.p.x - f.p.x) * (p2.x - f.p.x) +
                                (obj.p.y - f.p.y) * (p2.y - f.p.y)) /
                            dist(f.p, p2) ** 2
                        let cx = f.p.x + d * (p2.x - f.p.x)
                        let cy = f.p.y + d * (p2.y - f.p.y)
                        const dbcp = dist(obj.p, { x: cx, y: cy })
                        const dfcp = dist(f.p, { x: cx, y: cy })
                        if (dbcp <= 30 && dfcp <= f.md) {
                            let ns = Math.abs(f.s)
                            if (f.s > 0) {
                                obj.addForce(10, multVecCon(f.dir, ns / dfcp))
                            } else {
                                if (dfcp > 0) {
                                    obj.addForce(
                                        10,
                                        multVecCon(f.dir, ns / dfcp),
                                    )
                                }
                            }
                        }
                    }
                }
                tcans.forEach((tc) => {
                    if (
                        obj.p.y - obj.r >= tc.y - 30 &&
                        obj.p.y + obj.r <= tc.y + 40 &&
                        obj.p.x - obj.r >= tc.x - 30 &&
                        obj.p.x + obj.r <= tc.x + 30
                    ) {
                        dqueue.push(obj.n)
                    }
                })
                if (obj.p.y >= 6700 * meterPixRatio) {
                    dqueue.push(obj.n)
                }
                obj.phys()
            }
        })
        renderAllBalls()
        if (typeof rbDrawAll === "function") {
            rbDrawAll()
            if (!paused) {
                rbIntegrateAll()
            }
        }

        for (let n = dqueue.length - 1; n >= 0; n--) {
            const rem = dqueue[n]
            // remove ropes referencing the removed object (iterate backwards to avoid skipping after splice)
            for (let i = ropes.length - 1; i >= 0; i--) {
                if (ropes[i].b1 === rem || ropes[i].b2 === rem) {
                    ropes.splice(i, 1)
                }
            }
            // remove springs referencing the removed object (iterate backwards to avoid skipping after splice)
            for (let i = springs.length - 1; i >= 0; i--) {
                if (springs[i].b1 === rem || springs[i].b2 === rem) {
                    springs.splice(i, 1)
                }
            }
            // remove bars referencing the removed object (iterate backwards to avoid skipping after splice)
            for (let i = bars.length - 1; i >= 0; i--) {
                if (bars[i].b1 === rem || bars[i].b2 === rem) {
                    bars.splice(i, 1)
                }
            }
            objs.splice(rem, 1)
            for (let i = 0; i < objs.length; i++) {
                if (i >= rem) {
                    objs[i].n--
                    // shift all rope/spring/bar indices down for objects after the removed one
                }
            }
            for (let j = 0; j < ropes.length; j++) {
                if (ropes[j].b1 > rem) ropes[j].b1--
                if (ropes[j].b2 > rem) ropes[j].b2--
            }
            for (let j = 0; j < springs.length; j++) {
                if (springs[j].b1 > rem) springs[j].b1--
                if (springs[j].b2 > rem) springs[j].b2--
            }
            for (let j = 0; j < bars.length; j++) {
                if (bars[j].b1 > rem) bars[j].b1--
                if (bars[j].b2 > rem) bars[j].b2--
            }
        }

        ctx.strokeStyle = "black"
        lines.forEach((l) => {
            let np = v(0, 0)
            if (l.rail && l.rail.has && l.rail.kfs.length) {
                l.rail.t += paused ? 0 : l.rail.s * 0.1 || 10
                let rl = 0
                l.rail.kfs.forEach((kf) => {
                    rl += dist(kf.sp, kf.ep)
                })
                let td = l.rail.t / rl
                if (td > 1) {
                    td = 2 - td
                    if (td <= 0) {
                        l.rail.t = 0
                    }
                }
                const nrail = subVec(l.rail.kfs[0].ep, l.rail.kfs[0].sp)
                np = multVecCon(nrail, td)
            }
            if (l.color) {
                ctx.strokeStyle = `rgb(${l.color[0]},${l.color[1]},${l.color[2]})`
            } else {
                ctx.strokeStyle = "black"
            }
            let x1 = l.p1.x + np.x
            let y1 = l.p1.y + np.y
            let x2 = l.p2.x + np.x
            let y2 = l.p2.y + np.y
            if (l.m.h) {
                if (!paused) {
                    l.m.t += l.m.s
                }
                const sp1 = subVec(l.p1, addVec(l.m.p, np))
                const sp2 = subVec(l.p2, addVec(l.m.p, np))
                x1 =
                    sp1.x * Math.cos(l.m.t) -
                    sp1.y * Math.sin(l.m.t) +
                    l.m.p.x +
                    np.x
                y1 =
                    sp1.x * Math.sin(l.m.t) +
                    sp1.y * Math.cos(l.m.t) +
                    l.m.p.y +
                    np.y
                x2 =
                    sp2.x * Math.cos(l.m.t) -
                    sp2.y * Math.sin(l.m.t) +
                    l.m.p.x +
                    np.x
                y2 =
                    sp2.x * Math.sin(l.m.t) +
                    sp2.y * Math.cos(l.m.t) +
                    l.m.p.y +
                    np.y
            }
            ctx.lineWidth = l.w
            ctx.beginPath()
            ctx.moveTo(x1 + emv.x, y1 + emv.y)
            ctx.lineTo(x2 + emv.x, y2 + emv.y)
            ctx.stroke()
            ctx.lineWidth = 1
        })
        ctx.fillStyle = "gray"
        fans.forEach((f) => {
            drawFan(f)
        })
        tcans.forEach((tcan) => {
            ctx.drawImage(
                tcansrc,
                tcan.x - 64 + emv.x,
                tcan.y - 64 + emv.y,
                128,
                128,
            )
        })
        //4,28
        speedos.forEach((speedo) => {
            ctx.drawImage(
                speedosrc,
                speedo.x - 32 + emv.x,
                speedo.y - 32 + emv.y,
                64,
                64,
            )
            ctx.fillStyle = "black"
            ctx.font = "16px Arial"
            ctx.fillText(
                Math.round(speedo.v * meterPixRatio * targetRate * 0.25),
                speedo.x - 24 + emv.x,
                speedo.y + 14 + emv.y,
            )
        })

        ropes.forEach((rope) => {
            const b1 = objs[rope.b1]
            const b2 = objs[rope.b2]
            ctx.strokeStyle = "brown"
            ctx.lineWidth = 2
            ctx.beginPath()
            ctx.moveTo(b1.p.x + emv.x, b1.p.y + emv.y)
            ctx.lineTo(b2.p.x + emv.x, b2.p.y + emv.y)
            ctx.stroke()
            ctx.lineWidth = 1
        })
        bars.forEach((bar) => {
            const b1 = objs[bar.b1]
            const b2 = objs[bar.b2]
            if (!b1 || !b2) return

            ctx.strokeStyle = "black"
            ctx.lineWidth = 4
            ctx.beginPath()
            ctx.moveTo(b1.p.x + emv.x, b1.p.y + emv.y)
            ctx.lineTo(b2.p.x + emv.x, b2.p.y + emv.y)
            ctx.stroke()
            ctx.lineWidth = 1
        })

        inf = getEl("infcheck").checked
        let i = 0
        valves.forEach((v) => {
            if (i === parseInt(vninp.value)) {
                ctx.strokeStyle = "blue"
                ctx.lineWidth = 2
            } else {
                ctx.strokeStyle = "black"
                ctx.lineWidth = 1
            }
            ctx.fillStyle = `rgba(${v.c[0]},${v.c[1]},${v.c[2]},${v.o ? 0 : 100})`
            ctx.beginPath()
            ctx.arc(v.p.x + emv.x, v.p.y + emv.y, v.r, 0, 2 * Math.PI)
            ctx.fill()
            ctx.stroke()
            i++
        })
        if (!paused || ceinp.checked) {
            for (let n = 0; n < parseInt(substeps.value); n++) {
                prepareLines()
                const accelOk =
                    (await collideAllGPU(objs, 1)) || collideAllWasm(objs)
                for (const obj of objs) {
                    obj.collall(!accelOk)
                    obj.collwall()
                    obj.surfTens()
                    obj.tb = []
                }
                // relax constraints iteratively to improve stability
                const constraintIters = parseInt(substeps.value)
                for (let iter = 0; iter < constraintIters; iter++) {
                    ropes.forEach((rope) => {
                        const b1 = objs[rope.b1]
                        const b2 = objs[rope.b2]
                        const d = dist(b1.p, b2.p)
                        const diff = Math.min(0, rope.l - d)
                        const dir = norm(subVec(b2.p, b1.p))
                        const force = multVecCon(
                            dir,
                            diff * 0.5 * (16 / constraintIters ** 2),
                        )
                        b1.pp = addVec(b1.pp, force)
                        b2.pp = subVec(b2.pp, force)
                        if (diff === 0) return

                        // remove any inward relative velocity introduced by the correction
                        // so the rope doesn't cause a rebound (make the constraint inelastic)
                        const v1 = subVec(b1.p, b1.pp)
                        const v2 = subVec(b2.p, b2.pp)
                        const relVel =
                            (v2.x - v1.x) * dir.x + (v2.y - v1.y) * dir.y
                        if (relVel < 0) {
                            const m1 = b1.m !== undefined ? b1.m : 1
                            const m2 = b2.m !== undefined ? b2.m : 1
                            const invSum = 1 / (m1 + m2)
                            // maximum allowed rebound velocity (pixels/frame) derived from gravity
                            const maxBounce = Math.abs(grav) // * meterPixRatio / targetRate
                            const correctionVel = Math.min(-relVel, maxBounce)
                            const dp1 = multVecCon(
                                dir,
                                correctionVel * (m2 * invSum),
                            )
                            const dp2 = multVecCon(
                                dir,
                                -correctionVel * (m1 * invSum),
                            )
                            b1.pp = addVec(b1.pp, dp1)
                            b2.pp = addVec(b2.pp, dp2)
                        }
                    })

                    springs.forEach((rope, idx) => {
                        const b1 = objs[rope.b1]
                        const b2 = objs[rope.b2]
                        const d = dist(b1.p, b2.p)
                        const diff = rope.l - d
                        const dir = norm(subVec(b2.p, b1.p))
                        if (sbreak.checked) {
                            if (diff < -50) {
                                springs.splice(idx, 1)
                            }
                        }
                        // Add velocity damping
                        const relativeVel = subVec(
                            b2.v || { x: 0, y: 0 },
                            b1.v || { x: 0, y: 0 },
                        )
                        const dampingForce = multVecCon(
                            dir,
                            dot(relativeVel, dir) * 0.1,
                        )

                        const springForce = multVecCon(dir, diff * 0.5)
                        const totalForce = springForce //subVec(springForce, dampingForce)

                        b1.pp = addVec(b1.pp, multVecCon(totalForce, 1 / b1.w))
                        b2.pp = subVec(b2.pp, multVecCon(totalForce, 1 / b2.w))
                    })
                    // handle bars constraints (inelastic/limited-bounce)
                    bars.forEach((bar) => {
                        const b1 = objs[bar.b1]
                        const b2 = objs[bar.b2]
                        if (!b1 || !b2) return

                        const dx = b2.p.x - b1.p.x
                        const dy = b2.p.y - b1.p.y
                        const d = Math.hypot(dx, dy)
                        if (d < 1e-6) return

                        const inv1 = b1.f ? 0 : 1 / Math.max(b1.w || 1, 1)
                        const inv2 = b2.f ? 0 : 1 / Math.max(b2.w || 1, 1)
                        const invSum = inv1 + inv2
                        if (invSum === 0) return

                        const diff = (d - bar.l) / d
                        const stiffness = 1
                        const maxCorrection = 5
                        let cx = dx * diff * stiffness
                        let cy = dy * diff * stiffness
                        const correctionLength = Math.hypot(cx, cy)
                        if (correctionLength > maxCorrection) {
                            const correctionScale =
                                maxCorrection / correctionLength
                            cx *= correctionScale
                            cy *= correctionScale
                        }

                        const move1 = inv1 / invSum
                        const move2 = inv2 / invSum

                        b1.p.x += cx * move1
                        b1.p.y += cy * move1
                        b1.pp.x += cx * move1
                        b1.pp.y += cy * move1

                        b2.p.x -= cx * move2
                        b2.p.y -= cy * move2
                        b2.pp.x -= cx * move2
                        b2.pp.y -= cy * move2

                        const nx = dx / d
                        const ny = dy / d
                        const v1x = b1.p.x - b1.pp.x
                        const v1y = b1.p.y - b1.pp.y
                        const v2x = b2.p.x - b2.pp.x
                        const v2y = b2.p.y - b2.pp.y
                        const relVel = (v2x - v1x) * nx + (v2y - v1y) * ny
                        const dv1x = nx * relVel * move1
                        const dv1y = ny * relVel * move1
                        const dv2x = -nx * relVel * move2
                        const dv2y = -ny * relVel * move2

                        b1.pp.x -= dv1x
                        b1.pp.y -= dv1y
                        b2.pp.x -= dv2x
                        b2.pp.y -= dv2y
                    })
                }
                if (typeof rbResolveAll === "function") {
                    rbResolveAll()
                }
            }
        }
    }
    if (ml) {
        switch (ltype) {
            case 0:
                if (cn === 1) {
                    const snapped = snapLines(mx, my)
                    ctx.lineWidth = parseInt(lwinp.value)
                    ctx.beginPath()
                    ctx.moveTo(c1p.x + emv.x, c1p.y + emv.y)
                    ctx.lineTo(snapped.x + emv.x, snapped.y + emv.y)
                    ctx.stroke()
                    ctx.lineWidth = 1
                }
                break
            case 1:
                if (cn === 2) {
                    generateArcPrev(
                        cc.x,
                        cc.y,
                        cs.x,
                        cs.y,
                        mx,
                        my,
                        parseFloat(lwinp.value),
                        false,
                    )
                }
                break
            case 2:
                if (cn === 2) {
                    generateBezierPrev(
                        cc.x,
                        cc.y,
                        cs.x,
                        cs.y,
                        mx,
                        my,
                        parseFloat(lwinp.value),
                    )
                }
        }
    }
    if (fp && af && cn == 1) {
        const dir = norm(subVec({ x: mx, y: my }, fp))
        const a = getAngle(dir) + 1.57079633
        drawImage(
            t % 2 === 0 ? fan1 : fan2,
            fp.x + emv.x,
            fp.y + emv.y,
            40 / (innerHeight - 52),
            a,
        )
        ctx.setTransform(1, 0, 0, 1, fp.x + emv.x, fp.y + emv.y)
        ctx.rotate(a + Math.PI)
        ctx.drawImage(fanthingsrc, -30, 0, 60, dist({ x: mx, y: my }, fp))
        ctx.rotate(Math.PI)

        ctx.drawImage(fanthingsrc, -30, 0, 60, dist({ x: mx, y: my }, fp))
        ctx.setTransform(1, 0, 0, 1, 0, 0)
    }
    bombs.forEach((bomb) => {
        ctx.fillStyle = "red"
        ctx.drawImage(bomsrc, bomb.x - 16 + emv.x, bomb.y - 16 + emv.y, 32, 32)
    })
    magnets.forEach((magnet) => {
        ctx.drawImage(
            magsrc,
            magnet.x - 32 + emv.x,
            magnet.y - 32 + emv.y,
            64,
            64,
        )
    })
    if (dragging !== undefined && dragging !== null) {
        const b = objs[dragging]
        b.p.x = mx
        b.p.y = my
        b.pp.x = mx
        b.pp.y = my
    }
    if (draggedRB !== null) {
        draggedRB.p.x = mx
        draggedRB.p.y = my
        draggedRB.pp.x = mx
        draggedRB.pp.y = my
        draggedRB.updateWorldVerts()
    }
    if (!inf) {
        emv.x = 0
        emv.y = 0
    }
    //
    // GYATTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT
    // GYATTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT
    // GYATTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT
    //
    requestAnimationFrame(run)
}
setTimeout(run, 2000)

abbtn.addEventListener("click", () => {
    addObj(
        parseFloat(xinp.value) * meterPixRatio,
        parseFloat(yinp.value) * meterPixRatio,
        parseFloat(rinp.value) * meterPixRatio,
        parseFloat(binp.value),
        HEXRGB(cinp.value),
        parseFloat(vxinp.value) * meterPixRatio,
        parseFloat(vyinp.value) * meterPixRatio,
        parseFloat(winp.value),
    )
})
addboxbtn.addEventListener("click", () => {
    if (typeof addRBBox !== "function") return
    const x = parseFloat(xinp.value) * meterPixRatio
    const y = parseFloat(yinp.value) * meterPixRatio
    const w = parseFloat(bwinp.value) * meterPixRatio
    const h = parseFloat(bhinp.value) * meterPixRatio
    const angle = (parseFloat(bainp.value) || 0) * (Math.PI / 180)
    const mass = parseFloat(bmassinp.value) || 1
    const color = HEXRGB(bcolinp.value)
    addRBBox(x, y, w, h, { mass, color, angle })
})
window.addEventListener("keypress", (e) => {
    const typ = document.activeElement.tagName
    if (typ !== "INPUT" && typ !== "TEXTAREA") {
        switch (e.key) {
            case "c" || "Escape":
                selecting = false
                av = false
                af = false
                ml = false
                abomb = false
                arope.ia = false
                cn = 0
                deleting = false
                ltype = 0
                break
            case "l":
                ml = true
                canvas.style.cursor = "crosshair"
                break
            case "f":
                af = true
                canvas.style.cursor = "crosshair"
                break
            case " ":
                paused = paused ? false : true
                ppbtn.style.backgroundColor = paused ? "red" : "green"
                break
            case "k":
                paused = paused ? false : true
                ppbtn.style.backgroundColor = paused ? "red" : "green"
                break
            case "t":
                adding.ia = true
                adding.t = 1
                break
            case "r":
                arope.ia = true
                arope.t = 1
                break
            case "s":
                arope.ia = true
                arope.t = 2
                break
            case "b":
                arope.ia = true
                arope.t = 3
                break
            case "d":
                deleting = true
                break
            case "z":
                if (e.ctrlKey) {
                    lines.splice(lines.length - 1, 1)
                }
        }
    }
})
canvas.addEventListener("contextmenu", (e) => {
    e.preventDefault()
    xinp.value = mx / meterPixRatio
    yinp.value = my / meterPixRatio
})
canvas.addEventListener("dblclick", () => {
    seperateLines(mx, my)
})
canvas.addEventListener("mousedown", (e) => {
    mx = Math.round((e.clientX - offX) * ma) - emv.x
    my = Math.round((e.clientY - 75) * ma) - emv.y
    draggedValve = undefined
    if (typeof valves !== "undefined" && Array.isArray(valves)) {
        for (let i = valves.length - 1; i >= 0; i--) {
            if (dist({ x: mx, y: my }, valves[i].p) <= valves[i].r) {
                draggedValve = valves[i]
                break
            }
        }
    }
    if (!clicking) {
        sclick = { x: mx, y: my }
        semv = emv
    }
    clicking = true
    document.activeElement = canvas
})
window.addEventListener("mouseup", () => {
    suppressClick =
        drawing ||
        dragline.length > 0 ||
        (dragging !== undefined && dragging !== null) ||
        draggedRB !== null ||
        draggedValve !== undefined
    dragging = null
    draggedRB = null
    draggedValve = undefined
    dragline = []
    clicking = false
})
window.addEventListener("keyup", (e) => {
    hshift = false
})
window.addEventListener("keydown", (e) => {
    if (inf) {
        switch (e.key) {
            case "ArrowLeft":
                emv.x += 5
                break
            case "ArrowRight":
                emv.x -= 5
                break
            case "ArrowUp":
                emv.y += 5
                break
            case "ArrowDown":
                emv.y -= 5
        }
        if (e.shiftKey) {
            hshift = true
        }
    }
})
let pmx
let pmy
let draggedRB = null
let draggedValve
let suppressClick = false
canvas.addEventListener("mousemove", (e) => {
    mx = Math.round((e.clientX - offX) * ma) - emv.x
    my = Math.round((e.clientY - 75) * ma) - emv.y
    if (clicking) {
        if (draggedRB !== null) {
            draggedRB.p.x = mx
            draggedRB.p.y = my
            draggedRB.pp.x = mx
            draggedRB.pp.y = my
            draggedRB.updateWorldVerts()
        } else if (draggedValve !== undefined) {
            draggedValve.p.x = mx
            draggedValve.p.y = my
        } else if (!drawing) {
            let p = selectLinePoint(mx, my)
            dragline.forEach((pt) => {
                p.push(pt)
            })
            p.forEach((point) => {
                if (!dragline.contains(point)) {
                    dragline.push(point)
                }
                if (point.pn === 0) {
                    lines[point.n].p1 = { x: mx, y: my }
                }
                if (point.pn === 1) {
                    lines[point.n].p2 = { x: mx, y: my }
                }
            })
            if (p.length == 0) {
                if (draggedRB === null && draggedValve === undefined) {
                    draggedRB =
                        typeof rbSelectBody === "function"
                            ? rbSelectBody(mx, my) || null
                            : null
                    if (
                        draggedRB === null &&
                        typeof valves !== "undefined" &&
                        Array.isArray(valves)
                    ) {
                        const selectedValve = selectValve(mx, my)
                        if (selectedValve !== undefined)
                            draggedValve = valves[selectedValve]
                    }
                }
                if (draggedRB !== null) {
                    draggedRB.p.x = mx
                    draggedRB.p.y = my
                    draggedRB.pp.x = mx
                    draggedRB.pp.y = my
                    draggedRB.updateWorldVerts()
                } else if (draggedValve !== undefined) {
                    draggedValve.p.x = mx
                    draggedValve.p.y = my
                } else {
                    const sball = selectBall(mx, my)
                    if (sball !== undefined) {
                        const b = objs[sball]
                        b.p.x = mx
                        b.p.y = my
                        b.pp.x = mx
                        b.pp.y = my
                        dragging = sball
                    } else if (dragging !== undefined && dragging !== null) {
                        const b = objs[dragging]
                        b.p.x = mx
                        b.p.y = my
                        b.pp.x = mx
                        b.pp.y = my
                    }
                }
            }
            if (hshift && (inf || infspace)) {
                const np = addVec(semv, subVec({ x: mx, y: my }, sclick))
                emv = np
            }
        } else {
            c1p = { x: pmx, y: pmy }
            c2p = { x: mx, y: my }
            addLine(parseInt(lwinp.value))
        }
    }
    pmy = my
    pmx = mx
})
window.onclick = (e) => {
    if (suppressClick) {
        suppressClick = false
        if (e.target === canvas) {
            return
        }
    }
    //
    // GYATTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT
    // GYATTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT
    // GYATTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT
    //
    if (disec) {
        switch (cn) {
            case 0:
                d1p = { x: mx, y: my }
                cn = 1
                break
            case 1:
                d2p = { x: mx, y: my }
                cn = 2
                break
            case 2:
                let i = 0
                lines.forEach((l) => {
                    if (
                        pointInBox(d1p.x, d1p.y, d2p.x, d2p.y, l.p1) &&
                        pointInBox(d1p.x, d1p.y, d2p.x, d2p.y, l.p2)
                    ) {
                        lines.splice(i, 1)
                    } else {
                        i++
                    }
                })
                cn = 0
                disec = false
                return
        }
        return
    }

    if (e.target == canvas) {
        if (
            !selecting &&
            !ml &&
            !av &&
            !af &&
            !deleting &&
            !adding.ia &&
            !abomb &&
            !arope.ia
        ) {
            try {
                addObj(
                    mx,
                    my,
                    parseFloat(rinp.value) * meterPixRatio,
                    parseFloat(binp.value),
                    HEXRGB(cinp.value),
                    parseFloat(vxinp.value) * meterPixRatio,
                    parseFloat(vyinp.value) * meterPixRatio,
                    parseFloat(winp.value),
                )
            } catch (e) {
                alert(e)
            }
            return
        }
        if (
            selecting &&
            !ml &&
            !av &&
            !af &&
            !deleting &&
            !adding.ia &&
            !abomb &&
            !arope.ia
        ) {
            const s = select(mx, my)
            if (s !== false) {
                if (sil === false) {
                    objs[s].s = true
                }
                selected = s
                hidden.style.display = "block"

                canvas.style.cursor = "crosshair"
            }
            return
        }
        if (
            ml &&
            !selecting &&
            !av &&
            !af &&
            !deleting &&
            !adding.ia &&
            !abomb &&
            !arope.ia
        ) {
            switch (ltype) {
                case 0:
                    switch (cn) {
                        case 0:
                            c1p = snapLines(mx, my)

                            cn++
                            break
                        case 1:
                            c2p = snapLines(mx, my)
                            addLine(parseInt(lwinp.value))
                        //lines[lines.length-1].m={h:true,p:{x:mx, y:my},t:0}
                    }
                    break
                case 1:
                    switch (cn) {
                        case 0:
                            cc = snapLines(mx, my)
                            cn++
                            break
                        case 1:
                            cs = snapLines(mx, my)
                            cn = 2
                            break
                        case 2:
                            generateArc(
                                cc.x,
                                cc.y,
                                cs.x,
                                cs.y,
                                mx,
                                my,
                                parseFloat(lwinp.value),
                                false,
                            )
                            cn = 0
                            ltype = 0
                            ml = false
                    }
                    break
                case 2:
                    switch (cn) {
                        case 0:
                            cc = snapLines(mx, my)
                            cn++
                            break
                        case 1:
                            cs = snapLines(mx, my)
                            cn++
                            break
                        case 2:
                            generateBezier(
                                cc.x,
                                cc.y,
                                cs.x,
                                cs.y,
                                mx,
                                my,
                                parseFloat(lwinp.value),
                            )
                            cn = 0

                            ltype = 0
                            ml = false
                    }
            }
            return
        }
        if (
            av &&
            !selecting &&
            !af &&
            !ml &&
            !deleting &&
            !adding.ia &&
            !abomb &&
            !arope.ia
        ) {
            valves.push({
                p: { x: mx, y: my },
                r: parseFloat(rinp.value) * meterPixRatio,
                c: HEXRGB(cinp.value),
                o: false,
            })
            vninp.max = valves.length - 1
            av = false
            return
        }
        if (
            af &&
            !selecting &&
            !av &&
            !ml &&
            !deleting &&
            !adding.ia &&
            !abomb &&
            !arope.ia
        ) {
            switch (cn) {
                case 0:
                    fp = { x: mx, y: my }
                    cn++
                    break
                case 1:
                    addFan(
                        fp.x,
                        fp.y,
                        parseFloat(fsinp.value),
                        norm(subVec({ x: mx, y: my }, fp)),
                        { x: mx, y: my },
                    )
                    cn = 0
                    af = false
            }
            return
        }
        if (
            deleting &&
            !selecting &&
            !av &&
            !ml &&
            !af &&
            !adding.ia &&
            !abomb &&
            !arope.ia
        ) {
            let selecteda
            const sb = selectBall(mx, my)
            if (sb !== undefined) {
                selecteda = sb
                selecttype = "ball"
            }
            const sli = selectLine(mx, my)
            if (sli !== undefined) {
                selecteda = sli
                selecttype = "line"
            }
            const sv = selectValve(mx, my)
            if (sv !== undefined) {
                selecteda = sv
                selecttype = "valve"
            }
            const sf = selectFan(mx, my)
            if (sf !== undefined) {
                selecteda = sf
                selecttype = "fan"
            }
            const stc = selectTCan(mx, my)
            if (stc !== undefined) {
                selecteda = stc
                selecttype = "tcan"
            }
            if (selecttype !== "none") {
                switch (selecttype) {
                    case "ball":
                        for (let i = ropes.length - 1; i >= 0; i--) {
                            if (
                                ropes[i].b1 === selecteda ||
                                ropes[i].b2 === selecteda
                            ) {
                                ropes.splice(i, 1)
                            }
                        }
                        for (let i = springs.length - 1; i >= 0; i--) {
                            if (
                                springs[i].b1 === selecteda ||
                                springs[i].b2 === selecteda
                            ) {
                                springs.splice(i, 1)
                            }
                        }
                        for (let i = bars.length - 1; i >= 0; i--) {
                            if (
                                bars[i].b1 === selecteda ||
                                bars[i].b2 === selecteda
                            ) {
                                bars.splice(i, 1)
                            }
                        }
                        objs.splice(selecteda, 1)
                        for (let i = 0; i < objs.length; i++) {
                            if (i >= selecteda) {
                                objs[i].n--
                            }
                        }
                        for (let j = 0; j < ropes.length; j++) {
                            if (ropes[j].b1 > selecteda) ropes[j].b1--
                            if (ropes[j].b2 > selecteda) ropes[j].b2--
                        }
                        for (let j = 0; j < springs.length; j++) {
                            if (springs[j].b1 > selecteda) springs[j].b1--
                            if (springs[j].b2 > selecteda) springs[j].b2--
                        }
                        for (let j = 0; j < bars.length; j++) {
                            if (bars[j].b1 > selecteda) bars[j].b1--
                            if (bars[j].b2 > selecteda) bars[j].b2--
                        }
                        break
                    case "valve":
                        valves.splice(selecteda, 1)
                        vninp.max = valves.length - 1
                        break
                    case "fan":
                        fans.splice(selecteda, 1)
                        break
                    case "tcan":
                        tcans.splice(selecteda, 1)
                        break
                    case "line":
                        lines.splice(selecteda, 1)
                }
            }
            deleting = false
            selecttype = "none"
            return
        }
        if (
            !deleting &&
            !selecting &&
            !av &&
            !ml &&
            !af &&
            adding.ia &&
            !abomb &&
            !arope.ia
        ) {
            switch (adding.t) {
                case 1:
                    tcans.push({ x: mx, y: my })
                    adding.ia = false
                    break
                case 2:
                    lines[lninp.value].m = {
                        p: snapLines(mx, my),
                        h: true,
                        t: 0,
                        s: (msinp.value * 0.0174533) / targetRate,
                    }
                    adding.ia = false
                    break
                case 3:
                    addSpeedo({ x: mx, y: my })
                    adding.ia = false
                    break
                case 4:
                    logOut(cn)
                    switch (cn) {
                        case 0:
                            c1p = snapLines(mx, my)
                            cn++
                            break
                        case 1:
                            cn = 0
                            lines[lninp.value].rail.has = true
                            lines[lninp.value].rail.kfs[0] = {
                                sp: c1p,
                                ep: snapLines(mx, my),
                            }
                            lines[lninp.value].rail.s = parseFloat(rsinp.value)
                            lines[lninp.value].rail.t = 0
                            adding.ia = false
                    }
                    break
                case 5:
                    magnets.push({ x: mx, y: my })
                    adding.ia = false
                    break
            }
            return
        }
    }
    if (
        !deleting &&
        !selecting &&
        !av &&
        !ml &&
        !af &&
        !adding.ia &&
        abomb &&
        e.clientY < innerHeight - 50 &&
        !arope.ia
    ) {
        bombs.push({ x: mx, y: my })
        const bi = bombs.length - 1
        const bom = bombs[bi]
        abomb = false

        setTimeout(() => {
            objs.forEach((obj) => {
                const d = dist(bom, obj.p)
                if (d <= 50) {
                    const force = 500000 / d / obj.w
                    const nforce = multVecCon(norm(subVec(obj.p, bom)), force)
                    obj.pp.x -= nforce.x
                    obj.pp.y -= nforce.y
                }
            })
            bombs.splice(bi, 1)
        }, 5000)
    }
    if (
        !deleting &&
        !selecting &&
        !av &&
        !ml &&
        !af &&
        !adding.ia &&
        !abomb &&
        arope.ia
    ) {
        switch (cn) {
            case 0:
                s1b = selectBall(mx, my)
                if (s1b !== undefined) {
                    cn++
                }
                break
            case 1:
                s2b = selectBall(mx, my)
                if (s2b !== undefined && s2b !== s1b) {
                    if (arope.t == 1) {
                        addRope(s1b, s2b)
                    }
                    if (arope.t == 2) {
                        addSpring(s1b, s2b)
                    }
                    if (arope.t == 3) {
                        addBar(s1b, s2b)
                    }
                    arope.ia = false
                    cn = 0
                }
        }
    }
}
abarbtn.addEventListener("click", () => {
    arope.ia = true
    arope.t = 3
})
rinp.addEventListener("change", () => {
    winp.value = Math.PI * parseFloat(rinp.value) ** 2 * parseFloat(dinp.value)
})
dinp.addEventListener("change", () => {
    winp.value = Math.PI * parseFloat(rinp.value) ** 2 * parseFloat(dinp.value)
})
presets.addEventListener("change", () => {
    switch (presets.value) {
        case "sm":
            dinp.value = 78.3
            cinp.value = "#808080"
            binp.value = 0.2
            liq = false
            stinp.value = 0
            rinp.value = 5
            break
        case "pla":
            dinp.value = 12.5
            cinp.value = "#c9c9c9"
            binp.value = 0.8
            liq = false
            stinp.value = 0
            rinp.value = 5
            break
        case "fb":
            dinp.value = 12.5
            cinp.value = "#0080FF"
            binp.value = 1
            liq = false
            stinp.value = 0
            rinp.value = 5
            break
        case "nb":
            dinp.value = 12.5
            cinp.value = "#FF6961"
            binp.value = 0
            liq = false
            stinp.value = 0
            rinp.value = 5
            break
        case "w":
            dinp.value = 9.98
            cinp.value = "#004CFF"
            binp.value = 0.05
            rinp.value = 1
            vxinp.value = 100
            vyinp.value = 35
            acs.value = 1
            liq = true
            stinp.value = 72
            break
        case "m":
            dinp.value = 135.46
            cinp.value = "#B7B8B9"
            binp.value = 0.05
            rinp.value = 1
            vxinp.value = 100
            vyinp.value = 35
            acs.value = 1
            liq = true
            stinp.value = 72
            break
        case "sf":
            dinp.value = 0.35
            cinp.value = "#F9F9F9"
            binp.value = 0.1
            liq = false
            rinp.value = 5
            stinp.value = 0
            break
        case "sp":
            dinp.value = 1.5
            cinp.value = "#5050FF"
            binp.value = 0.4
            rinp.value = 5
            liq = false
            stinp.value = 0
    }
    winp.value = Math.PI * parseFloat(rinp.value) ** 2 * parseFloat(dinp.value)
    document.cookie = "btype= expires=Thu, 01 Jan 1970 00:00:00 UTC path=/"
    document.cookie = 'btype="' + presets.value + '" path=/'
})
rbbtn.addEventListener("click", () => {
    if (!sil) {
        objs.splice(selected, 1)
        for (let i = 0; i < objs.length; i++) {
            if (i >= selected) {
                objs[i].n--
            }
        }
    } else {
        lines.splice(selected, 1)
        for (let i = 0; i < lines.length; i++) {
            if (i >= selected) {
                lines[i].n--
            }
        }
    }
})
abmbtn.addEventListener("click", () => {
    abomb = true
})
clearbtn.addEventListener("click", () => {
    clear()
})
albtn.addEventListener("click", () => {
    ml = true
    canvas.style.cursor = "crosshair"
})
clearufbtn.addEventListener("click", () => {
    let deleted = []
    let i = 0
    objs.forEach((obj) => {
        if (!obj.f) {
            deleted.push(i)
        }
        i++
    })
    for (let d = deleted.length; d > 0; d--) {
        objs.splice(deleted[d - 1], 1)
    }
    rbClear()
    ropes = []
    springs = []
    bars = []
})
okbtn.addEventListener("click", () => {
    switch (asinp.value) {
        case "tc":
            adding.ia = true
            adding.t = 1
            getEl("crv").style.display = "none"
            getEl("mtr").style.display = "none"
            getEl("rail").style.display = "none"
            break
        case "m":
            adding.ia = true
            adding.t = 2
            getEl("crv").style.display = "none"
            getEl("mtr").style.display = "block"
            getEl("rail").style.display = "none"
            break
        case "curve":
            ml = true
            ltype = 1
            canvas.style.cursor = "crosshair"
            getEl("crv").style.display = "block"
            getEl("mtr").style.display = "none"
            getEl("rail").style.display = "none"
            break
        case "speedo":
            adding.ia = true
            adding.t = 3
            getEl("crv").style.display = "none"
            getEl("mtr").style.display = "none"
            getEl("rail").style.display = "none"
            break
        case "rail":
            adding.ia = true
            adding.t = 4
            getEl("crv").style.display = "none"
            getEl("mtr").style.display = "none"
            getEl("rail").style.display = "block"
            break
        case "mag":
            adding.ia = true
            adding.t = 5
            getEl("crv").style.display = "none"
            getEl("mtr").style.display = "none"
            getEl("rail").style.display = "none"
            break
    }
})
asinp.onchange = function () {
    switch (asinp.value) {
        case "tc":
            getEl("crv").style.display = "none"
            getEl("mtr").style.display = "none"
            getEl("rail").style.display = "none"
            break
        case "m":
            getEl("crv").style.display = "none"
            getEl("mtr").style.display = "block"
            getEl("rail").style.display = "none"
            break
        case "curve":
            getEl("crv").style.display = "block"
            getEl("mtr").style.display = "none"
            getEl("rail").style.display = "none"
            break
        case "speedo":
            getEl("crv").style.display = "none"
            getEl("mtr").style.display = "none"
            getEl("rail").style.display = "none"
            break
        case "rail":
            getEl("crv").style.display = "none"
            getEl("mtr").style.display = "none"
            getEl("rail").style.display = "block"
            break
    }
}
ppbtn.addEventListener("click", () => {
    paused = paused ? false : true
    ppbtn.style.backgroundColor = paused ? "red" : "green"
    clearInterval(loop)
    loop = setInterval(run, 1000 / targetRate)
})
rstbtn.addEventListener("click", () => {
    clear()
    const reader = new FileReader()
    /**
     *
     * @param {{target: {result: ArrayBuffer}}} e
     */
    reader.onload = (e) => {
        console.log(e.target.result)
        const arrayBuffer = e.target.result
        if (saveinp.files[0].name.endsWith(".psv")) {
            clear()
            decodeNewFile(arrayBuffer)
        } else {
            decodeMaterialFile(arrayBuffer)
        }
    }
    reader.readAsArrayBuffer(saveinp.files[0])
})
avbtn.addEventListener("click", () => {
    av = true

    canvas.style.cursor = "crosshair"
})
ocvbtn.addEventListener("click", () => {
    valves[parseInt(vninp.value)].o = valves[parseInt(vninp.value)].o
        ? false
        : true
})
afbtn.addEventListener("click", () => {
    af = true
})
scinp.addEventListener("change", () => {
    objs = []
    lines = []
    valves = []
    fans = []
    tcans = []
    cn = 0
    ml = false

    switch (scinp.value) {
        case "m":
            meterPixRatio = (innerHeight - 52) / 500
            break
        case "cm":
            meterPixRatio = (innerHeight - 52) * 0.5
            break
        case "mm":
            meterPixRatio = (innerHeight - 52) * 5
    }
})
dbtn.addEventListener("click", () => {
    deleting = true
})
grinp.addEventListener("change", () => {
    grav = grinp.value * 9.8
    if (grinp.value === 0) {
        grav = 0
    }
})
//setTimeout(()=>{document.body.firstChild.style.display="none"},5000)
sps.addEventListener("change", () => {
    saveData(sps.value, "savespersec")
})
acb.oncclick = function () {
    ltype = 1
}
window.addEventListener("beforeunload", () => {
    saveData(btoa(encode()), "save")
    if (getEl("sballsch").checked) {
        localStorage.setItem(`fullsave${saveslot}`, encodeNewFileBase64())
    }
})
cresinp.addEventListener("change", () => {
    cres = cresinp.value
})

dsbtn.onclick = () => {
    sm = 2
}
tsbtn.onclick = () => {
    sm = 3
}
saveslotinp.addEventListener("change", async () => {
    await setCloudData()
    if (getEl("sballsch").checked) {
        localStorage.setItem(`fullsave${saveslot}`, encodeNewFileBase64())
    }
    lines = []
    valves = []
    fans = []
    tcans = []
    objs = []
    polys = []
    saveslot = parseInt(saveslotinp.value)
    localStorage.setItem("saveslot", saveslot)
    saveData(saveslot, "saveslot")
    await loadSave(saveslot)
    if (getEl("sballsch").checked) {
        restoreFullSave(saveslot)
    }
})
bldok.addEventListener("click", () => {
    const color = HEXRGB(btypeinp.value)
    let dqueue = []
    objs.forEach((ball) => {
        if (compareArr(color, ball.c)) {
            dqueue.push(ball.n)
        }
    })
    for (let n = dqueue.length - 1; n >= 0; n--) {
        objs.splice(dqueue[n], 1)
        for (let i = 0; i < objs.length; i++) {
            if (i >= dqueue[n]) {
                objs[i].n--
            }
        }
    }
})

pcanv.addEventListener("click", (e) => {
    const x = e.offsetX
    const y = e.offsetY
    curp.push({ x, y })
})
pcanv.addEventListener("mousemove", (e) => {
    const tmx = e.offsetX
    const tmy = e.offsetY
    pctx.clearRect(0, 0, pcanv.width, pcanv.height)
    pctx.beginPath()
    console.log(curp)
    if (curp.length > 0) {
        pctx.moveTo(curp[0].x, curp[0].y)
        curp.forEach((p) => {
            pctx.lineTo(p.x, p.y)
        })
        pctx.lineTo(tmx, tmy)
        pctx.stroke()
        pctx.fill()
    }
})

getEl("exbtn").onclick = () => {
    const exbox = getEl("examples")
    if (exbox.style.display === "none" || exbox.style.display === "") {
        exbox.style.display = "block"
    } else {
        exbox.style.display = "none"
    }
}
document.querySelector("#examples .closebtn").onclick = () => {
    getEl("examples").style.display = "none"
}
let signedin = false
const shareFormEl = document.querySelector("#shareform")

async function renderShareForm() {
    const sf = await fetch("./shareform.html")
    const sftxt = await sf.text()
    shareFormEl.innerHTML = sftxt
}

;(async () => {
    const si = await testsignin()
    if (si.data) {
        await renderShareForm()
        signedin = true
    }
    console.log(signedin)
})()
console.log(signedin)

shareFormEl.addEventListener("click", async (e) => {
    const btn = e.target.closest("button")
    if (!btn || !shareFormEl.contains(btn)) return
    e.preventDefault()
    if (!signedin) {
        const usern = document.querySelector(
            '#shareform input[name="username"]',
        ).value
        const pass = document.querySelector(
            '#shareform input[name="password"]',
        ).value
        alert(signedin)
        if (btn.id == "sibtnf") {
            logOut("sineing in")
            btn.enabled = false
            try {
                const res = await signin(usern, pass)
                if (res) {
                    logOut(JSON.stringify(res))
                    signedin = true
                    await renderShareForm()
                }
            } catch (e) {
                logOut(e)
            }
            btn.enabled = true
        } else {
            logOut("sineing upp")
            btn.enabled = false
            try {
                const res = await signup(usern, pass)
                if (res) {
                    logOut(JSON.stringify(res))
                    signedin = true
                    await renderShareForm()
                }
            } catch (e) {
                logOut(e)
            }
            btn.enabled = true
        }
    } else {
        const titleinp = document.querySelector("#shareform input[name='name']")
        const cntinp = document.querySelector(
            "#shareform textarea[name='content']",
        )

        const afsfcb = document.querySelector(
            "#shareform input[type='checkbox']",
        )
        const content = cntinp.value
        const title = titleinp.value
        const addFile = afsfcb.checked
        btn.enabled = false
        if (addFile) {
            const data = encodeNewFile()
            const buffer = new Float32Array(data).buffer
            await post(content, buffer)
        } else {
            await post(content, null)
        }
        btn.enabled = true
    }
    console.log("Form handler finished")
})(async () => {
    const res = await fetch("./infobtn.json")
    const json = await res.json()
    for (const key in json) {
        /**
         * @type {HTMLSpanElement}
         */
        const btn = document.querySelector("#" + key)
        if (btn) {
            btn.onclick = function (e) {
                e.stopPropagation()
                alert(json[key])
                e.stopPropagation()
            }
        }
    }
})()
try {
    const texturesls = localStorage.getItem("stexs")
    const stexselect = getEl("svdtextslct")
    if (texturesls) {
        const texjson = JSON.parse(texturesls)
        for (const key in texjson) {
            const url = texjson[key]
            const n = "tex" + ntexname
            ntexname++
            loadTex(url, n)
            const opt = document.createElement("option")
            opt.value = n
            opt.textContent = n
            stexselect.appendChild(opt)
        }
    } else {
        localStorage.setItem("stexs", "{}")
    }
    stexselect.onchange = function () {
        curtex = stexselect.value
    }
    getEl("savetexbtn").onclick = function () {
        try {
            logOut("Saving texture...")
            logOut("Current texture: " + curtex)
            let json = localStorage.getItem("stexs")
            if (!json) {
                json = "{}"
                localStorage.setItem("stexs", json)
            }
            let texjson = JSON.parse(json)
            texjson[curtex] = texjson[curtex] = textures[curtex].src
            localStorage.setItem("stexs", JSON.stringify(texjson))
        } catch (e) {
            logOut("Error saving texture: " + e)
        }
    }
} catch (e) {
    logOut("Error loading textures: " + e)
}
const bpopups = Array.from(document.querySelectorAll(".bpopup"))
bpopups.forEach((b) => {
    b.addEventListener("mouseover", (e) => {
        e.stopImmediatePropagation()
        e.stopPropagation()
    })
})
/**
 * @type {HTMLButtonElement[]}
 */
const tbbs = document.querySelectorAll("#tpbarbtns button")
Array.from(tbbs).forEach((tbb) => {
    tbb.addEventListener("mouseenter", () => {
        tbb.style.backgroundColor = "rgba(240,240,240,100)"
    })
    tbb.addEventListener("mouseleave", () => {
        tbb.style.backgroundColor = "rgba(230,230,230,0)"
    })
    let queue = [tbb]
    while (queue.length > 0) {
        const first = queue.shift()

        const children = first.children
        if (children && children.length) {
            console.log(children)
            const ppup = children[0]
            first.addEventListener("click", () => {
                ppup.style.display = "block"
            })
            first.parentElement.addEventListener("mouseleave", () => {
                ppup.style.display = "none"
            })
            const ppupc = ppup.children
            Array.from(ppupc).forEach((bt) => {
                bt.addEventListener("mouseenter", (e) => {
                    bt.style.backgroundColor = "rgba(240,240,240,100)"
                    e.stopPropagation()
                })
                bt.addEventListener("mouseleave", (e) => {
                    bt.style.backgroundColor = "rgba(230,230,230,0)"
                    e.stopPropagation()
                })
                queue.push(bt)
            })
        }
    }
})
getPosts()
    .then((posts) => {
        logOut(
            "Testing - this feature will only work on the second url (https://boxsand.netlify.app)",
        )
        logOut(posts)
        logOut("Loding")
        window.postsCache = posts.data || []
        const psts = postsToHtml(posts)
        getEl("excontain").innerHTML = psts
    })
    .catch((e) => {
        logOut(
            "Testing - this feature will only work on the second url (https://boxsand.netlify.app)",
        )
        logOut("Error (this is prob cuz ur not on the old link): " + e)
    })

const excontain = getEl("excontain")
excontain.addEventListener("click", (e) => {
    const btn = e.target.closest(".download-save")
    if (!btn) return
    const idx = parseInt(btn.dataset.idx)
    const post = (window.postsCache || [])[idx]
    if (!post || !post.file) {
        logOut("No file on this post")
        return
    }
    const buffer = base64ToArrayBuffer(post.file)
    const blob = new Blob([buffer], { type: "application/octet-stream" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `save-${post._id || idx}.psv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
})
