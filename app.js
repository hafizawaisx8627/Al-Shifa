// Initialize Lucide Icons
lucide.createIcons();

// Custom cursor disabled

// Mobile Navbar Toggle
const mobileToggle = document.querySelector('.mobile-toggle');
const navLinks = document.querySelector('.nav-links');

mobileToggle.addEventListener('click', () => {
    navLinks.classList.toggle('active');
    const icon = mobileToggle.querySelector('i');
    if (navLinks.classList.contains('active')) {
        icon.setAttribute('data-lucide', 'x');
    } else {
        icon.setAttribute('data-lucide', 'menu');
    }
    lucide.createIcons();
});

// Spatial UI Card 3D Tilt Effect
const spatialCards = document.querySelectorAll('[data-tilt]');

spatialCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left; // x position within the element
        const y = e.clientY - rect.top;  // y position within the element
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        // Calculate tilt angles (max 15 degrees)
        const tiltX = ((centerY - y) / centerY) * 12;
        const tiltY = ((x - centerX) / centerX) * 12;
        
        card.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateZ(10px)`;
    });
    
    card.addEventListener('mouseleave', () => {
        card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)`;
    });
});

// Direct Call Link handling - no form submission required

// Smooth Active Nav Link Highlighting
const sections = document.querySelectorAll('section');
const navItems = document.querySelectorAll('.nav-links a');

window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (pageYOffset >= (sectionTop - 200)) {
            current = section.getAttribute('id');
        }
    });

    navItems.forEach(item => {
        item.classList.remove('active');
        if (item.getAttribute('href').slice(1) === current) {
            item.classList.add('active');
        }
    });
});

/* ==========================================
   Three.js 3D Liquid Glass Background
   ========================================== */

const canvas = document.getElementById('liquid-bg');
const scene = new THREE.Scene();

// Camera setup
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.z = 8;

// Renderer setup
const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// Lights
const ambientLight = new THREE.AmbientLight(0x0f2624, 1.5);
scene.add(ambientLight);

const pointLight1 = new THREE.PointLight(0xa8ebd9, 3, 50);
pointLight1.position.set(10, 10, 10);
scene.add(pointLight1);

const pointLight2 = new THREE.PointLight(0x1ebd9c, 2.5, 50);
pointLight2.position.set(-10, -10, 5);
scene.add(pointLight2);

// Liquid Blob Geometry & Material
const geometry = new THREE.SphereGeometry(3, 128, 128);

// Store original positions for deformation
const positionAttribute = geometry.attributes.position;
const originalPositions = positionAttribute.clone();

// Glass Material using MeshPhysicalMaterial
const material = new THREE.MeshPhysicalMaterial({
    color: 0x98dbcc,
    roughness: 0.15,
    metalness: 0.05,
    transmission: 0.9,
    ior: 1.45,
    thickness: 1.8,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
    side: THREE.DoubleSide
});

const blob = new THREE.Mesh(geometry, material);
scene.add(blob);

// Interactive Mouse Target position for Blob movement
let targetX = 0;
let targetY = 0;

document.addEventListener('mousemove', (event) => {
    // Normalize coordinates (-1 to 1)
    targetX = (event.clientX / window.innerWidth) * 2 - 1;
    targetY = -(event.clientY / window.innerHeight) * 2 + 1;
});

// Render/Animation Loop
const clock = new THREE.Clock();

function animate() {
    const elapsedTime = clock.getElapsedTime();

    // Fluid liquid vertex morphing animation
    const time = elapsedTime * 0.8;
    const positions = geometry.attributes.position;
    
    for (let i = 0; i < positions.count; i++) {
        // Read original position
        const x = originalPositions.getX(i);
        const y = originalPositions.getY(i);
        const z = originalPositions.getZ(i);

        // Displace position based on Math.sin & Math.cos waves
        const offset = 0.35 * Math.sin(x * 1.5 + time) * Math.cos(y * 1.5 + time) * Math.sin(z * 1.5 + time);
        
        // Displace radially
        const length = Math.sqrt(x*x + y*y + z*z);
        const ratio = (length + offset) / length;

        positions.setXYZ(i, x * ratio, y * ratio, z * ratio);
    }
    
    // Notify Three.js that vertices have updated
    geometry.attributes.position.needsUpdate = true;
    geometry.computeVertexNormals();

    // Gentle Blob rotation
    blob.rotation.x = elapsedTime * 0.05;
    blob.rotation.y = elapsedTime * 0.08;

    // Follow mouse position slowly for spatial depth effect
    blob.position.x += (targetX * 2.5 - blob.position.x) * 0.05;
    blob.position.y += (targetY * 2.0 - blob.position.y) * 0.05;

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
}

animate();

// Window Resize handling
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});
