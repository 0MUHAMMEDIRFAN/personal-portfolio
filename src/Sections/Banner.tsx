import React, { useEffect, useState } from 'react';
import Scene3d from '../lib/Scene3d';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import gsap from 'gsap';
import contents from '../../contents.json';

const Banner: React.FC = () => {
    const [showPortrait, setShowPortrait] = useState(false);
    useEffect(() => {
        const hero = document.getElementById('home')!;
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
        if (reduced.matches) {
            setShowPortrait(true);
            return;
        }
        let disposed = false;
        let scene: Scene3d | undefined;
        try {
            scene = new Scene3d('Banner3dImage', 'Banner3dParent');
            scene.initialize();
            scene.animate();
            // Keep one-finger page scrolling available over the canvas.
            scene.controls.enabled = !window.matchMedia('(pointer: coarse)').matches;
            scene.canvas.style.touchAction = 'pan-y pinch-zoom';
        } catch {
            scene?.destroy();
            setShowPortrait(true);
            return;
        }
        const bannerScene = scene;

        const timeline = gsap.timeline({ paused: true, defaults: { ease: 'power1.inOut' } });
        let frame = 0;
        const sync = () => {
            frame = 0;
            const { top, height } = hero.getBoundingClientRect();
            const distance = window.innerWidth >= 768
                ? Math.max(height - window.innerHeight, 1)
                : bannerScene.canvas.clientHeight;
            timeline.progress(reduced.matches ? 0 : gsap.utils.clamp(0, 1, -top / Math.max(distance, 1)));
        };
        const schedule = () => {
            if (!frame) frame = requestAnimationFrame(sync);
        };
        const observer = new ResizeObserver(schedule);
        observer.observe(hero);
        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule);
        reduced.addEventListener('change', schedule);

        const loader = new GLTFLoader();
        loader.load(
            '/assets/models/MacBook.glb',
            (gltf) => {
                if (disposed) return;
                bannerScene.loadedModel = gltf;
                const loadedModel = gltf.scene;
                const screen = loadedModel.getObjectByName('Screen');

                const textureLoader = new THREE.TextureLoader();
                const screenTexture = textureLoader.load('/assets/Zero-white-logo.png', (texture) => {
                    texture.flipY = false;
                    texture.colorSpace = THREE.SRGBColorSpace;
                });
                const material = new THREE.MeshBasicMaterial({ map: screenTexture });

                if (screen) {
                    if (screen.children[3] && screen.children[3] instanceof THREE.Mesh) {
                        (screen.children[3] as THREE.Mesh).material = material;
                    }
                }
                bannerScene.scene.add(loadedModel);
                // Turn toward the camera, then fold the lid and turn away.
                timeline
                    .to(loadedModel.rotation, { y: -0.38, duration: 0.35 }, 0)
                    .to(loadedModel.rotation, { y: 2.75, duration: 0.65 }, 0.35)
                    .to(loadedModel.position, { y: 1.5, duration: 0.4 }, 0)
                    .to(loadedModel.position, { y: 0, duration: 0.6 }, 0.4);
                if (screen) timeline.to(screen.rotation, { x: 0, duration: 0.55 }, 0.38);
                sync();
            },
            undefined,
            (err) => {
                if (disposed) return;
                setShowPortrait(true);
                bannerScene.destroy();
                console.error('Error loading 3D MacBook model:', err);
            }
        );

        return () => {
            disposed = true;
            observer.disconnect();
            window.removeEventListener('scroll', schedule);
            window.removeEventListener('resize', schedule);
            reduced.removeEventListener('change', schedule);
            cancelAnimationFrame(frame);
            timeline.kill();
            bannerScene.destroy();
        };
    }, []);

    return (
        <section className="w-full pt-28 pb-16 md:py-0" id="home">
            <div className="flex flex-col-reverse md:flex-row md:items-start gap-8 lg:gap-12 justify-between items-center w-[min(90%,75rem)] mx-auto">
                {/* Text Content */}
                <div className="w-full md:w-7/12">
                    <div className="hero-intro flex flex-col justify-center gap-4">
                        <div className="flex items-center gap-2">
                            <span className="w-8 h-[2px] bg-tertiary"></span>
                            <h4 className="text-sm font-semibold tracking-widest uppercase text-tertiary">
                                Hello, I am
                            </h4>
                        </div>

                        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
                            Muhammed Irfan
                        </h1>

                        <h2 className="text-xl sm:text-2xl font-semibold text-tertiary leading-snug">
                            Frappe / ERPNext Developer &amp; Full-Stack Software Engineer
                        </h2>

                        <p className="text-base sm:text-lg text-secondary font-medium leading-relaxed">
                            Building custom ERPNext business workflows, full-stack web &amp; mobile apps, and WhatsApp Cloud API automations. Open-source contributor to the Frappe framework.
                        </p>

                        {/* Action buttons & Socials */}
                        <div className="flex flex-wrap items-center gap-4 pt-2">
                            <a
                                href="#skills"
                                className="px-6 py-3 rounded-lg bg-tertiary text-dark font-semibold text-sm sm:text-base hover:opacity-90 transition-all shadow-lg shadow-tertiary/20"
                            >
                                Explore Skills
                            </a>
                            <a
                                href="#experience"
                                className="px-6 py-3 rounded-lg border border-white/20 hover:border-tertiary text-secondary font-semibold text-sm sm:text-base hover:text-tertiary transition-all"
                            >
                                Experience
                            </a>

                            <div className="flex items-center gap-3 pl-2">
                                <a
                                    href="https://www.linkedin.com/in/0muhammedirfan"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label="LinkedIn profile of Muhammed Irfan"
                                    className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-secondary hover:text-tertiary hover:border-tertiary transition-all"
                                >
                                    <i className="fa-brands fa-linkedin-in text-base"></i>
                                </a>
                                <a
                                    href="https://github.com/0MUHAMMEDIRFAN"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label="GitHub profile of Muhammed Irfan"
                                    className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-secondary hover:text-tertiary hover:border-tertiary transition-all"
                                >
                                    <i className="fa-brands fa-github text-base"></i>
                                </a>
                                <a
                                    href="https://www.instagram.com/0muhammedirfan"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label="Instagram profile of Muhammed Irfan"
                                    className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-secondary hover:text-tertiary hover:border-tertiary transition-all"
                                >
                                    <i className="fa-brands fa-instagram text-base"></i>
                                </a>
                                <a
                                    href="https://x.com/0muhammedirfan"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label="X / Twitter profile of Muhammed Irfan"
                                    className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-secondary hover:text-tertiary hover:border-tertiary transition-all"
                                >
                                    <i className="fa-brands fa-x-twitter text-base"></i>
                                </a>
                            </div>
                        </div>
                    </div>
                    <div className="hero-detail flex flex-col justify-center gap-5">
                        <h2 className="text-3xl lg:text-5xl font-bold tracking-tight">Systems I build<span className="text-tertiary">.</span></h2>
                        <div className="p-4 rounded-xl bg-primary-alt/80 border border-white/10 text-secondary-alt text-sm sm:text-base leading-relaxed">
                            <p>
                                I build Frappe and ERPNext applications for healthcare, manufacturing, HR and CRM. My work connects sales orders, invoices and purchasing with web and mobile apps built using Next.js, the MERN stack and React Native.
                            </p>
                        </div>

                        {/* Authority Stats Grid (12K+ Followers, Experience, Reviews, Awards) */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                            {contents.stats.map((stat, sIdx) => (
                                <div key={sIdx} className="bg-primary-alt/90 border border-white/10 hover:border-tertiary/40 transition-colors rounded-xl p-3 flex flex-col items-center text-center">
                                    <span className="text-xl sm:text-2xl font-black text-tertiary">{stat.value}</span>
                                    <span className="text-[11px] sm:text-xs text-secondary-alt font-medium mt-1 leading-snug">{stat.label}</span>
                                </div>
                            ))}
                        </div>

                    </div>
                </div>

                {/* 3D Model Container */}
                <div className="hero-stage w-full md:w-5/12 max-w-[480px]" id="Banner3dParent">
                    {showPortrait ? (
                        <img src="/assets/profile.jpg" width={460} height={460} alt="Muhammed Irfan" className="mx-auto aspect-square w-full max-w-72 rounded-3xl border border-white/10 object-cover" />
                    ) : (
                        <canvas id="Banner3dImage" className="w-full aspect-[7/5]" aria-hidden="true" />
                    )}
                </div>
            </div>
        </section>
    );
};

export default Banner;

