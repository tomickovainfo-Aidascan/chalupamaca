#!/bin/sh
# Před nahráním spustit: sh verze.sh 5   (nové číslo, aby telefony nedržely starou verzi)
sed -i -E "s/((src|href)=\"(lib\/fflate|nastaveni|staty|spolecne|cteni|host|majitel|ochrana|styl)\.(js|css))(\?v=[0-9]+)?\"/\1?v=$1\"/g; s/(<span class=\"verze\">)[^<]*/\1verze $1/" index.html host.html ochrana.html
