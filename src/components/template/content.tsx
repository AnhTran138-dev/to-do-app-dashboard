import "@/styles/content.css";

import { cn } from "@/lib/utils";
import React from "react";

interface ContentTemplateProps {
  children: React.ReactNode;
  content?: React.ReactNode;
  title: string;
  description: string;
  size?: "sm" | "md" | "lg" | "xl" | "2xl";
}

const sizeStyles = {
  sm: { title: "sm:text-lg", desc: "sm:text-xs" },
  md: { title: "sm:text-xl", desc: "sm:text-sm" },
  lg: { title: "sm:text-2xl", desc: "sm:text-md" },
  xl: { title: "sm:text-3xl", desc: "sm:text-lg" },
  "2xl": { title: "sm:text-4xl", desc: "sm:text-xl" },
};

export const ContentTemplate: React.FC<ContentTemplateProps> = ({
  children,
  content,
  title,
  description,
  size = "md",
}) => {
  const { title: titleSize, desc: descSize } = sizeStyles[size];

  return (
    <React.Fragment>
      <section className=" rounded-4xl shadow-2xl overflow-hidden bg-slate-600/20">
        <article
          id="content-background"
          className="relative h-28 sm:h-40 px-4 sm:px-10 py-4 sm:py-7 text-white flex flex-col justify-end"
        >
          <img
            src="@/assets/images/image.png"
            alt="Background"
            fetchPriority="high"
            className="absolute inset-0 w-full h-full object-cover -z-10"
          />
          <p className={cn("text-gray-400", descSize)}>{description}</p>
          <h1 className={cn("font-bold", titleSize)}>{title}</h1>
        </article>

        <div>{content}</div>
      </section>
      <div className="mt-4">{children}</div>
    </React.Fragment>
  );
};
