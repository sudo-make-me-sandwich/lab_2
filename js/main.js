var scene = new THREE.Scene();
var camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.1, 700);
var renderer = new THREE.WebGLRenderer({ antialias: true });
var loader = new THREE.TextureLoader();
// создание массива планет
var planets = [];
document.body.appendChild(renderer.domElement);

function sphere(radius, texture, pos) {
    // создание геометрии для сферы
    var geometry = new THREE.SphereGeometry(radius, 32, 32);
    // загрузка текстуры
    var tex = loader.load("pics/" + texture, render);
    tex.minFilter = THREE.NearestFilter;
    // создание материала
    var material = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide });
    // создание объекта
    var mesh = new THREE.Mesh(geometry, material);
    mesh.position.copy(pos);
    // размещение объекта в сцене
    scene.add(mesh);
    return mesh;
}

function addSun() {
    return sphere(10, "sunmap.jpg", new THREE.Vector3(0, 0, 0));
}

function addSky() {
    return sphere(300, "starmap.jpg", new THREE.Vector3(0, 0, 0));
}

function addPlanet(radius, texture, pos, rotationSpeed, orbitSpeed) {
    // создание объекта планеты 
    var planet = {};
    // добавление поля для хранения позиции
    planet.pos = pos;
    // добавление поля для хранения сферы
    planet.sphere = sphere(radius, texture, pos);
    planet.rotationSpeed = rotationSpeed;
    planet.orbitSpeed = orbitSpeed;
    // добавление объекта планеты в массив
    planets.push(planet);
    return planet;
}

addSky();
addSun();
addPlanet(0.9, "mercury/mercurymap.jpg", new THREE.Vector3(16, 0, 0), 1 / 59, 365 / 88);
addPlanet(2.2, "venus/venusmap.jpg", new THREE.Vector3(24, 0, 0), -1 / 243, 365 / 225);
var earth = addPlanet(2.3, "earth/earthmap1k.jpg", new THREE.Vector3(33, 0, 0), 1, 1);
var moon = sphere(0.63, "earth/moon/moonmap1k.jpg", new THREE.Vector3(earth.pos.x + 4, 0, 0));
addPlanet(1.22, "mars/marsmap1k.jpg", new THREE.Vector3(48, 0, 0), 1 / 1.03, 365 / 687);

camera.position.set(18, 18, 65);
camera.lookAt(new THREE.Vector3(18, 0, 0));

function render() {
    renderer.render(scene, camera);
}

function resize() {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
    render();
}

window.addEventListener("resize", resize);
resize();

function drawOrbit(radius) {
    var lineGeometry = new THREE.Geometry();
    for (var i = 0; i <= 180; i++) {
        var angle = 2 * Math.PI * i / 180;
        lineGeometry.vertices.push(new THREE.Vector3(radius * Math.cos(angle), 0, radius * Math.sin(angle)));
    }
    // параметры: цвет, размер черты, размер промежутка
    var lineMaterial = new THREE.LineDashedMaterial({ color: 0xcccc00, dashSize: 1, gapSize: 1 });
    var line = new THREE.Line(lineGeometry, lineMaterial);
    line.computeLineDistances();
    scene.add(line);
}

// перебор планет
for (var i = 0; i < planets.length; i++) {
    drawOrbit(planets[i].pos.x);
}

var clock = new THREE.Clock();
var elapsed = 0;
var keyboard = new THREEx.KeyboardState();
var selected = 0;
function updateCamera() {
    for (var key = 0; key <= planets.length; key++) {
        if (keyboard.pressed(String(key))) selected = key;
    }
    if (selected === 0) {
        camera.position.set(0, 66, 112);
        camera.lookAt(scene.position);
        return;
    }
    var target = planets[selected - 1].sphere.position;
    camera.position.set(target.x, target.y + 4, target.z + 10);
    camera.lookAt(target);
}

function animate() {
    requestAnimationFrame(animate);
    // время, прошедшее с предыдущего вызова getDelta()
    var delta = clock.getDelta();
    elapsed += delta;
    for (var i = 0; i < planets.length; i++) {
        var planet = planets[i];
        var angle = elapsed * 0.12 * planet.orbitSpeed;
        planet.sphere.position.set(planet.pos.x * Math.cos(angle), 0, planet.pos.x * Math.sin(angle));
        planet.sphere.rotation.y += delta * planet.rotationSpeed;
    }
    var lunarAngle = elapsed * 0.12 * 365 / 27.3;
    moon.position.set(earth.sphere.position.x + 4 * Math.cos(lunarAngle), 0,
        earth.sphere.position.z + 4 * Math.sin(lunarAngle));
    updateCamera();
    render();
}
animate();