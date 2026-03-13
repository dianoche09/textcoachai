#!/bin/bash
# Frame raw screenshots with device bezels using FrameMe
# Usage: ./frame.sh
# Place raw screenshots in public/screenshots/iphone/en/ before running

set -e

FRAMEME="${FRAMEME_PATH:-/tmp/frameme/.build/release/frameme}"
SKILL_DIR="$HOME/.claude/skills/asc-screenshots/skills/asc-screenshots"
BEZEL="$SKILL_DIR/iphone-17-pro-max.png"

if [ ! -f "$FRAMEME" ]; then
  echo "Error: frameme not found at $FRAMEME"
  echo "Build it: git clone https://github.com/joshluongo/frameme.git /tmp/frameme && cd /tmp/frameme && swift build -c release"
  exit 1
fi

if [ ! -f "$BEZEL" ]; then
  echo "Error: bezel not found at $BEZEL"
  echo "Install skill: git clone https://github.com/keremerkan/asc-screenshots ~/.claude/skills/asc-screenshots"
  exit 1
fi

echo "Framing iPhone screenshots..."
mkdir -p public/framed/iphone/en

SCREENSHOTS_DIR="public/screenshots/iphone/en"
PNG_COUNT=$(ls "$SCREENSHOTS_DIR"/*.png 2>/dev/null | wc -l)

if [ "$PNG_COUNT" -eq 0 ]; then
  echo "No PNG files found in $SCREENSHOTS_DIR"
  echo ""
  echo "Take these screenshots in the iPhone 17 Pro Max simulator (2796×2556 native, use 1290×2796 logical):"
  echo "  home.png      — Home screen (categories list)"
  echo "  coach.png     — AI Coach screen (showing 4 tone variations)"
  echo "  analyze.png   — Conversation Analyzer screen"
  echo "  practice.png  — Practice Mode screen"
  echo "  profile.png   — Profile/Gamification screen (streaks, badges)"
  echo ""
  echo "Then run this script again."
  exit 0
fi

"$FRAMEME" "$BEZEL" "$SCREENSHOTS_DIR"/*.png --output public/framed/iphone/en

echo "Done! Framed images saved to public/framed/iphone/en/"
echo "Run: npm run dev -- --port 3847"
