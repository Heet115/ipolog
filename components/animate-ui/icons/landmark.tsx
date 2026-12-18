"use client"

import * as React from "react"
import { motion, type Variants } from "motion/react"

import {
  getVariants,
  useAnimateIconContext,
  IconWrapper,
  type IconProps,
} from "@animate-ui/react/icons"

type LandmarkProps = IconProps<keyof typeof animations>

const animations = {
  default: {
    roof: {
      initial: { y: 0 },
      animate: {
        y: [0, -1.5, 0],
        transition: { duration: 0.4, ease: "easeInOut" },
      },
    },
    pillar1: {
      initial: { scaleY: 1 },
      animate: {
        scaleY: [1, 0.72, 1],
        transformOrigin: "bottom",
        transition: { duration: 0.35, ease: "easeInOut", delay: 0.02 },
      },
    },
    pillar2: {
      initial: { scaleY: 1 },
      animate: {
        scaleY: [1, 0.72, 1],
        transformOrigin: "bottom",
        transition: { duration: 0.35, ease: "easeInOut", delay: 0.07 },
      },
    },
    pillar3: {
      initial: { scaleY: 1 },
      animate: {
        scaleY: [1, 0.72, 1],
        transformOrigin: "bottom",
        transition: { duration: 0.35, ease: "easeInOut", delay: 0.12 },
      },
    },
    pillar4: {
      initial: { scaleY: 1 },
      animate: {
        scaleY: [1, 0.72, 1],
        transformOrigin: "bottom",
        transition: { duration: 0.35, ease: "easeInOut", delay: 0.17 },
      },
    },
    base: {},
  } satisfies Record<string, Variants>,
} as const

function IconComponent({ size, ...props }: LandmarkProps) {
  const { controls } = useAnimateIconContext()
  const variants = getVariants(animations)

  return (
    <motion.svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <motion.path
        d="M11.119 2.205a2 2 0 0 1 1.762 0l7.84 3.846A.5.5 0 0 1 20.5 7h-17a.5.5 0 0 1-.22-.949z"
        variants={variants.roof}
        initial="initial"
        animate={controls}
      />
      <motion.path
        d="M6 18v-7"
        variants={variants.pillar1}
        initial="initial"
        animate={controls}
      />
      <motion.path
        d="M10 18v-7"
        variants={variants.pillar2}
        initial="initial"
        animate={controls}
      />
      <motion.path
        d="M14 18v-7"
        variants={variants.pillar3}
        initial="initial"
        animate={controls}
      />
      <motion.path
        d="M18 18v-7"
        variants={variants.pillar4}
        initial="initial"
        animate={controls}
      />
      <motion.path
        d="M3 22h18"
        variants={variants.base}
        initial="initial"
        animate={controls}
      />
    </motion.svg>
  )
}

function Landmark(props: LandmarkProps) {
  return <IconWrapper icon={IconComponent} {...props} />
}

export {
  animations,
  Landmark,
  Landmark as LandmarkIcon,
  type LandmarkProps,
  type LandmarkProps as LandmarkIconProps,
}
