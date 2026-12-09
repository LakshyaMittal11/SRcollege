import { useEffect, useRef } from "react";

import { useFrame } from "@react-three/fiber";

import * as THREE from "three";

import gsap from "gsap";

import { ScrollTrigger } from "gsap/ScrollTrigger";

import StudentModel from "./StudentModel";

gsap.registerPlugin(ScrollTrigger);

export default function CharacterMovement() {

  const group = useRef(null);

  const animationRef = useRef("idle");

  const movement = useRef({

    progress: 0,

    velocity: 0,

    active: false,

  });

  const reducedMotion = useRef(false);

  // ==========================================
  // SCROLL CONTROLLER
  // ==========================================

  useEffect(() => {

    const section = document.querySelector("#home");

    if (!section) return;

    const mm = gsap.matchMedia();

    mm.add(

      "(min-width: 901px) and (min-height: 650px) and (prefers-reduced-motion: no-preference)",

      () => {

        reducedMotion.current = false;

        const trigger = ScrollTrigger.create({

          trigger: section,

          start: "top top",

          end: () => `+=${window.innerHeight * 2.5}`,

          // CameraController already handles pinning.

          pin: false,

          refreshPriority: -1,

          onUpdate: (self) => {

            movement.current.progress = self.progress;

            movement.current.velocity =
              self.getVelocity();

            movement.current.active = self.isActive;

          },

          onToggle: (self) => {

            movement.current.active = self.isActive;

            if (!self.isActive) {

              movement.current.velocity = 0;

              animationRef.current = "idle";

            }

          },

        });

        return () => {

          trigger.kill();

          movement.current.progress = 0;

          movement.current.velocity = 0;

          movement.current.active = false;

          animationRef.current = "idle";

        };

      }

    );

    mm.add(

      "(prefers-reduced-motion: reduce)",

      () => {

        reducedMotion.current = true;

        animationRef.current = "idle";

        if (group.current) {

          group.current.position.set(0, 0, 0);

        }

      }

    );

    return () => {

      mm.revert();

    };

  }, []);

  // ==========================================
  // REAL-TIME CHARACTER MOVEMENT
  // ==========================================

  useFrame((state, delta) => {

    if (!group.current) return;

    if (reducedMotion.current) return;

    const dt = Math.min(delta, 0.05);

    const current = movement.current;

    // Smoothly reduce velocity when scrolling stops

    current.velocity = THREE.MathUtils.damp(

      current.velocity,

      0,

      8,

      dt

    );

    const isMoving =

      current.active &&

      Math.abs(current.velocity) > 35;

    // ========================================
    // IDLE / WALK ANIMATION SWITCH
    // ========================================

    animationRef.current =
      isMoving ? "walk" : "idle";

    // ========================================
    // FORWARD CHARACTER MOVEMENT
    // ========================================

    const targetZ =

      Math.sin(current.progress * Math.PI) * 0.22;

    group.current.position.z = THREE.MathUtils.damp(

      group.current.position.z,

      targetZ,

      6,

      dt

    );

  }, -1);

  return (

    <group ref={group}>

      <StudentModel

        animation="idle"

        animationRef={animationRef}

      />

    </group>

  );

}