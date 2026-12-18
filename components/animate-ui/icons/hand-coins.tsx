"use client"

import * as React from "react"
import { motion, type Variants } from "motion/react"

import {
  getVariants,
  useAnimateIconContext,
  IconWrapper,
  type IconProps,
} from "@animate-ui/react/icons"

type HandCoinsProps = IconProps<keyof typeof animations>

const animations = {
  default: {
    coin1: {
      initial: { y: 0 },
      animate: {
        y: [0, -2.5, 0],
        transition: { duration: 0.45, ease: "easeInOut" },
      },
    },
    coin2: {
      initial: { y: 0 },
      animate: {
        y: [0, -2.5, 0],
        transition: { duration: 0.45, ease: "easeInOut", delay: 0.1 },
      },
    },
    hand: {
      initial: { y: 0 },
      animate: {
        y: [0, 1, 0],
        transition: { duration: 0.4, ease: "easeInOut" },
      },
    },
  } satisfies Record<string, Variants>,
} as const

function IconComponent({ size, ...props }: HandCoinsProps) {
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
      <motion.circle
        cx={16}
        cy={9}
        r={2.9}
        variants={variants.coin1}
        initial="initial"
        animate={controls}
      />
      <motion.circle
        cx={6}
        cy={5}
        r={3}
        variants={variants.coin2}
        initial="initial"
        animate={controls}
      />
      <motion.path
        d="M11 15h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 17"
        variants={variants.hand}
        initial="initial"
        animate={controls}
      />
      <motion.path
        d="m7 21 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9"
        variants={variants.hand}
        initial="initial"
        animate={controls}
      />
      <motion.path
        d="m2 16 6 6"
        variants={variants.hand}
        initial="initial"
        animate={controls}
      />
    </motion.svg>
  )
}

function HandCoins(props: HandCoinsProps) {
  return <IconWrapper icon={IconComponent} {...props} />
}

export {
  animations,
  HandCoins,
  HandCoins as HandCoinsIcon,
  type HandCoinsProps,
  type HandCoinsProps as HandCoinsIconProps,
}
