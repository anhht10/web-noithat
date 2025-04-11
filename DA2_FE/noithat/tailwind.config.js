/** @type {import('tailwindcss').Config} */

import plugin from 'tailwindcss/plugin';
import { transform } from 'typescript';

const Myclass = plugin(function ({ addUtilities }) {
    addUtilities({
        '.all-unset': {
            all: 'unset',
        },
        '.my-rotate-y-180': {
            transform: 'rotateY(180deg)',
        },
        '.preserve-3d': {
            transformStyle: 'preserve-3d',
        },
        '.perspective': {
            perspective: '1000px',
        },
        '.backface-hidden': {
            backfaceVisibility: 'hidden',
        },
        '.underline-animation-link': {
            textUnderlineOffset: '0px',
            transitionProperty: 'all',
            transitionTimingFunction: 'cubic-bezier(0.4, 0, 0.2, 1)',
            transitionDuration: '150ms',
            '&:hover': {
                color: '#206cff',
                textDecorationLine: 'underline',
                textUnderlineOffset: '2px',
            },
        },
        '.scroll-thin': {
            overflow: 'hidden',
            overflowY: 'auto',
            '&::-webkit-scrollbar': {
                width: '5px',
                height: '2px',
                borderRadius: '10px',
            },
            '&::-webkit-scrollbar-thumb': {
                borderRadius: '10px',
            },
            '&::-webkit-scrollbar-track': {},
        },
        '.scroll-thin:hover': {
            // scrollbarColor: '#717171 transparent',
            '&::-webkit-scrollbar-thumb': {
                backgroundColor: '#717171',
            },
            '&::-webkit-scrollbar': {
                backgroundColor: '#f1f1f1',
            },
        },
        '.scroll-2': {
            overflow: 'hidden',
            overflowY: 'auto',
            '&::-webkit-scrollbar': {
                width: '2px',
                height: '2px',
                borderRadius: '10px',
                margin: '0 2px 0 0 ',
            },
            '&::-webkit-scrollbar-thumb': {
                borderRadius: '10px',
            },
            '&::-webkit-scrollbar-track': {},
        },
        '.scroll-2:hover': {
            // scrollbarColor: '#717171 transparent',
            '&::-webkit-scrollbar-thumb': {
                backgroundColor: '#717171',
            },
            '&::-webkit-scrollbar': {
                backgroundColor: '#f1f1f1',
            },
        },

        '.scroll-0': {
            overflow: 'auto',
            '&::-webkit-scrollbar': {
                width: '0px',
                height: '0px',
                borderRadius: '0px',
                margin: '0 0px 0 0 ',
            },
            '&::-webkit-scrollbar-thumb': {
                borderRadius: '0px',
            },
            '&::-webkit-scrollbar-track': {},
        },
    });
});

export default {
    content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
    theme: {
        extend: {
            colors: {
                primary: '#ECBC76',
                'bg-color': 'rgb(19 27 45)',
            },
            backgroundImage: {
                tick: "url('./src/assets/images/tick.svg'),url('../src/assets/images/tick.svg')",
            },
            spacing: {
                'max-w-content': '1304px',
            },
            fontWeight: {
                'my-font': '370',
            },
            animation: {
                'spin-fast': 'spin 0.5s linear infinite',
            },

            screens: {
                phone: '320px',
                'm-450': '450px',
                'm-540': '540px',
                // tablet: '640px',
                // 'm-800': '800px',
                // laptop: '1024px',
                // desktop: '1280px',
            },
        },
    },
    plugins: [Myclass],
};
