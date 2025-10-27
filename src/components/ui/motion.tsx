import { motion, HTMLMotionProps } from "framer-motion";
import type { HTMLAttributes, ReactElement } from "react";

type MotionComponent<T extends keyof HTMLElementTagNameMap> = {
  (props: HTMLMotionProps<T> & HTMLAttributes<T>): ReactElement;
  displayName?: string;
};

export const MotionDiv = motion.div as MotionComponent<"div">;
export const MotionMain = motion.main as MotionComponent<"main">;
export const MotionP = motion.p as MotionComponent<"p">;
export const MotionSection = motion.section as MotionComponent<"section">;
export const MotionHeader = motion.header as MotionComponent<"header">;
export const MotionSpan = motion.span as MotionComponent<"span">;
export const MotionLi = motion.li as MotionComponent<"li">;
