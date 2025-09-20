let lastTime = performance.now()
let fps = 0
let minFps = Infinity
let maxFps = 0
let totalFps = 0
let frameCount = 0
let fpsHistory = []
let chartBars = []
let animationId = null

const fpsDisplay = document.getElementById('fps')
const minFpsDisplay = document.getElementById('min-fps')
const avgFpsDisplay = document.getElementById('avg-fps')
const maxFpsDisplay = document.getElementById('max-fps')
const objectCountDisplay = document.getElementById('object-count')
const fpsChart = document.getElementById('fps-chart')
const add1Btn = document.getElementById('add-1')
const add10Btn = document.getElementById('add-10')
const add100Btn = document.getElementById('add-100')
const add1000Btn = document.getElementById('add-1000')
const clearAllBtn = document.getElementById('clear-all')
const doubleObjectsBtn = document.getElementById('double-objects')
const crashTestBtn = document.getElementById('crash-test')
const normalButtonsContainer = document.getElementById('normal-buttons')
const crashButtonsContainer = document.getElementById('crash-buttons')

let isCrashTestOn = false

function initChart() {
    fpsChart.innerHTML = ''
    chartBars = []
    for (let i = 0; i < 50; i++) {
        const bar = document.createElement('div')
        bar.className = 'bar'
        bar.style.height = '0%'
        fpsChart.appendChild(bar)
        chartBars.push(bar)
    }
}

function calculateFPS() {
    const currentTime = performance.now()
    const deltaTime = currentTime - lastTime
    fps = Math.round(1000 / deltaTime)
    fpsDisplay.textContent = fps
    fpsDisplay.classList.remove('medium', 'poor')
    if (fps >= 50) {
    } else if (fps >= 30) {
        fpsDisplay.classList.add('medium')
    } else {
        fpsDisplay.classList.add('poor')
    }
    if (fps < minFps) minFps = fps
    if (fps > maxFps) maxFps = fps
    frameCount++
    totalFps += fps
    fpsHistory.push(fps)
    if (fpsHistory.length > 50) {
        fpsHistory.shift()
    }
    updateChart()
    minFpsDisplay.textContent = minFps === Infinity ? 0 : minFps
    avgFpsDisplay.textContent = Math.round(totalFps / frameCount)
    maxFpsDisplay.textContent = maxFps
    lastTime = currentTime
    animationId = requestAnimationFrame(calculateFPS)
}

function updateChart() {
    const maxFpsForChart = Math.max(...fpsHistory, 60)
    fpsHistory.forEach((value, index) => {
        const bar = chartBars[index]
        const height = (value / maxFpsForChart) * 100
        bar.style.height = `${height}%`
        bar.classList.remove('medium', 'poor')
        if (value >= 50) {
        } else if (value >= 30) {
            bar.classList.add('medium')
        } else {
            bar.classList.add('poor')
        }
    })
}

let scene, camera, renderer
let objects = []

function initThreeJS() {
    const container = document.getElementById('canvas-container')
    const width = container.clientWidth
    const height = container.clientHeight
    scene = new THREE.Scene()
    scene.background = new THREE.Color(0x0a0a1a)
    camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000)
    camera.position.z = 30
    renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setSize(width, height)
    container.appendChild(renderer.domElement)
    const ambientLight = new THREE.AmbientLight(0x404040, 0.5)
    scene.add(ambientLight)
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1)
    directionalLight.position.set(1, 1, 1)
    scene.add(directionalLight)
    window.addEventListener('resize', () => {
        const newWidth = container.clientWidth
        const newHeight = container.clientHeight
        camera.aspect = newWidth / newHeight
        camera.updateProjectionMatrix()
        renderer.setSize(newWidth, newHeight)
    })
    animate()
}

function addBoxes(count) {
    for (let i = 0; i < count; i++) {
        const geometry = new THREE.BoxGeometry(1, 1, 1)
        const material = new THREE.MeshStandardMaterial({
            color: new THREE.Color(Math.random(), Math.random(), Math.random())
        })
        const box = new THREE.Mesh(geometry, material)
        box.position.x = (Math.random() - 0.5) * 40
        box.position.y = (Math.random() - 0.5) * 40
        box.position.z = (Math.random() - 0.5) * 40
        box.rotation.x = Math.random() * Math.PI
        box.rotation.y = Math.random() * Math.PI
        const scale = 0.5 + Math.random() * 1.5
        box.scale.set(scale, scale, scale)
        scene.add(box)
        objects.push(box)
    }
    updateObjectCount()
}

function updateObjectCount() {
    const objectCount = objects.length
    objectCountDisplay.textContent = objectCount
}

function clearAllObjects() {
    objects.forEach(object => {
        scene.remove(object)
    })
    objects = []
    updateObjectCount()
}

function doubleObjects() {
    const currentCount = objects.length
    clearAllObjects()
    addBoxes(currentCount * 2)
}

function toggleCrashTest() {
    isCrashTestOn = !isCrashTestOn
    if (isCrashTestOn) {
        crashTestBtn.textContent = 'Crash Test: ON'
        crashTestBtn.classList.add('on')
        normalButtonsContainer.classList.add('hidden')
        crashButtonsContainer.classList.remove('hidden')
    } else {
        crashTestBtn.textContent = 'Crash Test: OFF'
        crashTestBtn.classList.remove('on')
        normalButtonsContainer.classList.remove('hidden')
        crashButtonsContainer.classList.add('hidden')
    }
}

function animate() {
    requestAnimationFrame(animate)
    objects.forEach(object => {
        object.rotation.x += 0.01
        object.rotation.y += 0.01
    })
    renderer.render(scene, camera)
}

add1Btn.addEventListener('click', () => addBoxes(1))
add10Btn.addEventListener('click', () => addBoxes(10))
add100Btn.addEventListener('click', () => addBoxes(100))
add1000Btn.addEventListener('click', () => addBoxes(1000))
clearAllBtn.addEventListener('click', clearAllObjects)
doubleObjectsBtn.addEventListener('click', doubleObjects)
crashTestBtn.addEventListener('click', toggleCrashTest)

initChart()
calculateFPS()
initThreeJS()

const resetStatsBtn = document.getElementById('reset-stats')

function resetStats() {
    minFps = Infinity
    maxFps = 0
    totalFps = 0
    frameCount = 0
    fpsHistory = []
    minFpsDisplay.textContent = 0
    avgFpsDisplay.textContent = 0
    maxFpsDisplay.textContent = 0
}

resetStatsBtn.addEventListener('click', resetStats)
