//simple express server that returns a json
const express = require('express');

const app = express();

function intersects(existing, candidate) {
  for (const plat of existing) {
    if (plat.type === 'horizontal' && candidate.type === 'horizontal') {
      if (plat.start.y === candidate.start.y) {
        if (plat.end.x > candidate.start.x && plat.start.x < candidate.end.x) {
          return true;
        }
      }
    } else if (plat.type === 'vertical' && candidate.type === 'vertical') {
      if (plat.start.x === candidate.start.x) {
        if (plat.end.y > candidate.start.y && plat.start.y < candidate.end.y) {
          return true;
        }
      }
    } else {
      // Rectangle overlap
      const rectA = plat.type === 'horizontal'
        ? { x1: plat.start.x, y1: plat.start.y, x2: plat.end.x, y2: plat.start.y + plat.height }
        : { x1: plat.start.x, y1: plat.start.y, x2: plat.start.x + plat.width, y2: plat.end.y };
      const rectB = candidate.type === 'horizontal'
        ? { x1: candidate.start.x, y1: candidate.start.y, x2: candidate.end.x, y2: candidate.start.y + candidate.height }
        : { x1: candidate.start.x, y1: candidate.start.y, x2: candidate.start.x + candidate.width, y2: candidate.end.y };
      if (rectA.x1 < rectB.x2 && rectA.x2 > rectB.x1 && rectA.y1 < rectB.y2 && rectA.y2 > rectB.y1) {
        return true;
      }
    }
  }
  return false;
}
function generatePathPlatforms(towerWidth, towerHeight, jumpForce) {
  const platforms = [];
  const minWidth = 2, maxWidth = 10, minHeight = 2, maxHeight = 5;
  const floorY = 0;
  let floorCount = Math.floor(towerWidth / maxWidth) + 2;
  for (let i = 0; i < floorCount; i++) {
    const width = Math.floor(Math.random() * (maxWidth - minWidth + 1)) + minWidth;
    const x = i * Math.floor(towerWidth / floorCount);
    const height = Math.floor(Math.random() * (maxHeight - minHeight + 1)) + minHeight;
    platforms.push({
      type: 'horizontal',
      width,
      height,
      start: { x, y: floorY },
      end: { x: x + width, y: floorY }
    });
  }

  let currentY = minHeight;
  let currentX = Math.floor(Math.random() * (towerWidth - maxWidth));
  while (currentY < towerHeight - maxHeight) {
    const isHorizontal = Math.random() < 0.7;
    let platform, width, height, x, y;
    let tries = 0;
    do {
      tries++;
      if (isHorizontal) {
        width = Math.floor(Math.random() * (maxWidth - minWidth + 1)) + minWidth;
        height = Math.floor(Math.random() * (maxHeight - minHeight + 1)) + minHeight;
        x = Math.floor(Math.random() * (towerWidth - width));
        y = currentY;
        platform = {
          type: 'horizontal', width, height,
          start: { x, y }, end: { x: x + width, y }
        };
      } else {
        width = Math.floor(Math.random() * (maxWidth - minWidth + 1)) + minWidth;
        height = Math.floor(Math.random() * (maxHeight - minHeight + 1)) + minHeight;
        x = Math.floor(Math.random() * (towerWidth - width));
        y = currentY;
        platform = {
          type: 'vertical', width, height,
          start: { x, y }, end: { x, y: y + height }
        };
      }
    } while (intersects(platforms, platform) && tries < 10);
    platforms.push(platform);
    currentY += Math.floor(Math.random() * jumpForce) + 1;
    currentX = Math.floor(Math.random() * (towerWidth - maxWidth));
  }
  platforms.push({
    type: 'horizontal',
    width: Math.floor(Math.random() * (maxWidth - minWidth + 1)) + minWidth,
    height: Math.floor(Math.random() * (maxHeight - minHeight + 1)) + minHeight,
    start: { x: Math.floor(Math.random() * (towerWidth - maxWidth)), y: towerHeight },
    end: { x: Math.floor(Math.random() * (towerWidth - maxWidth)) + maxWidth, y: towerHeight }
  });
  return platforms;
}
app.get('/', (req, res) => {
  const towerWidth = 50;
  const towerHeight = 100;
  const jumpForce = 3;
  const platforms = generatePathPlatforms(towerWidth, towerHeight, jumpForce);

    // Get number of orbs from query param, default to 1
    const numOrbs = parseInt(req.query.orbs) || 1;
    const orbs = [];
    let orbTries = 0;
    while (orbs.length < numOrbs && orbTries < numOrbs * 100) {
      let orb = {
        x: Math.floor(Math.random() * towerWidth),
        y: Math.floor(Math.random() * towerHeight)
      };
      const overlaps = platforms.some(p => {
        if (p.type === 'horizontal') {
          return orb.y >= p.start.y && orb.y < p.start.y + p.height && orb.x >= p.start.x && orb.x < p.end.x;
        } else {
          return orb.x >= p.start.x && orb.x < p.start.x + p.width && orb.y >= p.start.y && orb.y < p.end.y;
        }
      }) || orbs.some(o => o.x === orb.x && o.y === orb.y);
      if (!overlaps) {
        orbs.push(orb);
      }
      orbTries++;
    }

    res.json({ towerWidth, towerHeight, platforms, orbs });
});

app.listen(3000, () => {
  console.log('Server is running on port 3000');
});
