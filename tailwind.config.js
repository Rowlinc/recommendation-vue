/** @type {import('tailwindcss').Config} */
export default {
    darkMode: 'class',
    content: ['./index.html', './src/**/*.{js,ts,jsx,tsx,vue}'],
    theme: {
        extend: {
            colors: {
                primary: {
                        bgc: '#FFFFFF',
                        asidebgc: '#cbd5e1',
                        tc: '#000000',
                        asidechoose:'#c1c6cb'
                },
                dark: {
                        bgc: '#475569',
                        asidebgc: '#2d3a4b',
                        tc: 'rgb(131, 125, 125)',
                        asidechoose: '#1e293b'
                }
            },
            height: {
                nav: '10vh'
            },
            width: {
                aside: '14vw'
            }
        }
    },
    plugins: []
}
