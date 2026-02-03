"use client";

import { useRef } from "react";
import { Event } from "@/types";
import EventCard from "./EventCard";

interface EventCarouselProps {
    title: string;
    events: Event[];
}

export default function EventCarousel({ title, events }: EventCarouselProps) {
    const scrollContainerRef = useRef<HTMLDivElement>(null);

    const scroll = (direction: "left" | "right") => {
        if (scrollContainerRef.current) {
            const scrollAmount = direction === "left" ? -400 : 400;
            scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
        }
    };

    if (events.length === 0) return null;

    return (
        <div className="space-y-4 mb-8 group/carousel">
            {/* Title & Controls */}
            <div className="flex items-center justify-between px-4 md:px-12">
                <h2 className="text-xl md:text-2xl font-bold text-gray-100 hover:text-white cursor-pointer transition-colors">
                    {title}
                </h2>

                {/* Pagination Indicators (Visual Only) */}
                <div className="hidden md:flex space-x-1 opacity-0 group-hover/carousel:opacity-100 transition-opacity duration-300">
                    {[...Array(Math.min(5, Math.ceil(events.length / 4)))].map((_, i) => (
                        <div key={i} className="w-2 h-0.5 bg-gray-600" />
                    ))}
                </div>
            </div>

            {/* Carousel Container */}
            <div className="relative group">
                {/* Left Arrow */}
                <button
                    onClick={() => scroll("left")}
                    className="hidden md:flex absolute left-0 top-0 bottom-0 z-20 w-12 bg-black/50 hover:bg-black/70 items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                >
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                </button>

                {/* Scrollable Content */}
                <div
                    ref={scrollContainerRef}
                    className="flex overflow-x-auto gap-4 px-4 md:px-12 pb-8 scrollbar-hide snap-x snap-mandatory"
                    style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
                >
                    {events.map((event) => (
                        <div key={event.id} className="flex-none w-[85vw] md:w-[calc(25%-12px)] snap-center first:pl-0 last:pr-12">
                            <EventCard event={event} />
                        </div>
                    ))}
                </div>

                {/* Right Arrow */}
                <button
                    onClick={() => scroll("right")}
                    className="hidden md:flex absolute right-0 top-0 bottom-0 z-20 w-12 bg-black/50 hover:bg-black/70 items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                >
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                </button>
            </div>
        </div>
    );
}
