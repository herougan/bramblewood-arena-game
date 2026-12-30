UI fonts, self-hosted from Fontsource (npm @fontsource/*), all under the SIL Open Font License 1.1:
Baloo 2 (Ek Type), Nunito (Vernon Adams et al.), Lilita One (Juan Montoreano), MedievalSharp (Wojciech Kalinowski), Caveat (Impallari Type; shop tape labels).
fonts.css is generated; latin + latin-ext subsets only. Script fonts for Tamil/CJK come from Google Fonts on demand on the website;
the desktop build ships offline subsets of them from electron/fonts/ (served as fonts/script/, 2026-10-18).
2026-12-31 (OPT3): Baloo 2 (500-800) and Nunito (400-800) are one variable file each, cut from npm @fontsource-variable/* with fontTools (weight range, no hinting); MedievalSharp without
hinting. The first screen loads 3 files / 88 KB (was 8 / 163 KB). The single-weight files left here are for tools/ (pictures and videos made with PIL / ffmpeg); no page loads them.
