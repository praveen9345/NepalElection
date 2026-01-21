import React, { useRef, useEffect, useCallback, useImperativeHandle } from 'react';
import { PostConfig } from '../types';
import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  NEPAL_FLAG_CRIMSON_COLOR,
  NEPAL_FLAG_BLUE_COLOR,
  NEPAL_FLAG_WHITE_COLOR, // Explicitly import white if needed for clarity
  NEPAL_ELECTION_TITLE,
  APP_LOGO_BASE64, // Import new logo constants
  APP_LOGO_WIDTH_RATIO,
  APP_LOGO_TOP_MARGIN_RATIO,
  APP_LOGO_LEFT_MARGIN_RATIO,
} from '../constants';

interface ImageCanvasProps {
  config: PostConfig;
  onImageReady: (imageUrl: string) => void;
  setCanDownload: (can: boolean) => void;
}

export interface ImageCanvasRef {
  downloadImage: () => void;
}

// Function to draw the custom vote logo, updated to precisely match the line-art reference
const drawVoteLogo = (ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number) => {
  ctx.save();
  ctx.translate(x, y);

  ctx.strokeStyle = NEPAL_FLAG_BLUE_COLOR; // Use Nepal flag blue for all outlines
  ctx.lineWidth = 4; // Consistent line thickness for icon
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const iconScale = 0.9; // Scale down the entire icon slightly
  const scaledWidth = width * iconScale;
  const scaledHeight = height * iconScale;
  const offsetX = (width - scaledWidth) / 2;
  const offsetY = (height - scaledHeight) / 2;
  ctx.translate(offsetX, offsetY);


  const boxWidth = scaledWidth * 0.6; // Made smaller (was 0.7)
  const boxHeight = scaledHeight * 0.45; // Adjusted slightly for proportion (was 0.5)
  const boxDepth = boxWidth * 0.2; // Represents the perspective depth
  const boxFrontX = (scaledWidth - boxWidth) / 2;
  const boxFrontY = scaledHeight * 0.35; // Position of the box, slightly higher

  // --- Draw Ballot Box Outline ---

  // Front face rectangle
  ctx.beginPath();
  ctx.rect(boxFrontX, boxFrontY, boxWidth, boxHeight);
  ctx.stroke();

  // Top face lines (perspective)
  ctx.beginPath();
  ctx.moveTo(boxFrontX, boxFrontY);
  ctx.lineTo(boxFrontX + boxDepth, boxFrontY - boxDepth * 0.8); // Top-left back corner
  ctx.lineTo(boxFrontX + boxWidth + boxDepth, boxFrontY - boxDepth * 0.8); // Top-right back corner
  ctx.lineTo(boxFrontX + boxWidth, boxFrontY); // Connect to front face
  ctx.stroke();

  // Right face lines (perspective)
  ctx.beginPath();
  ctx.moveTo(boxFrontX + boxWidth, boxFrontY);
  ctx.lineTo(boxFrontX + boxWidth + boxDepth, boxFrontY - boxDepth * 0.8); // Top-right back corner
  ctx.lineTo(boxFrontX + boxWidth + boxDepth, boxFrontY + boxHeight - boxDepth * 0.8); // Bottom-right back corner
  ctx.lineTo(boxFrontX + boxWidth, boxFrontY + boxHeight); // Connect to front face
  ctx.stroke();

  // Slot on top face (a simple horizontal line)
  const slotWidth = boxWidth * 0.5;
  const slotX = boxFrontX + boxWidth * 0.25;
  const slotY = boxFrontY - boxDepth * 0.8 + scaledHeight * 0.12; // Adjusted to be on the top plane
  ctx.beginPath();
  ctx.moveTo(slotX, slotY);
  ctx.lineTo(slotX + slotWidth, slotY);
  ctx.stroke();


  // --- Draw Ballot Paper Outline ---
  const ballotPaperWidth = scaledWidth * 0.2;
  const ballotPaperHeight = scaledHeight * 0.3; // Adjusted for reference image
  const ballotPaperAngle = -Math.PI / 8; // Slight tilt
  const ballotPaperCenterX = boxFrontX + boxWidth * 0.6;
  const ballotPaperCenterY = boxFrontY - scaledHeight * 0.05;

  ctx.save();
  ctx.translate(ballotPaperCenterX, ballotPaperCenterY);
  ctx.rotate(ballotPaperAngle);

  // Paper body rectangle
  ctx.beginPath();
  ctx.rect(-ballotPaperWidth / 2, -ballotPaperHeight / 2, ballotPaperWidth, ballotPaperHeight);
  ctx.stroke();

  ctx.restore(); // Restore ballot paper transformations

  // --- Draw "VOTE" text on front of box ---
  const voteTextSize = boxHeight * 0.4;
  const voteTextY = boxFrontY + boxHeight * 0.5; // Centered vertically on the box front
  const voteTextX = boxFrontX + boxWidth / 2;

  ctx.font = `bold ${voteTextSize}px Arial`;
  ctx.fillStyle = NEPAL_FLAG_BLUE_COLOR; // Nepal flag blue text
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('VOTE', voteTextX, voteTextY);


  ctx.restore(); // Restore main context (undo offset and scale)
};

// Function to draw the custom top stripe (now a solid red stripe)
const drawTopStripe = (ctx: CanvasRenderingContext2D, height: number) => {
  ctx.fillStyle = NEPAL_FLAG_CRIMSON_COLOR;
  ctx.fillRect(0, 0, CANVAS_WIDTH, height);
};


const ImageCanvas = React.forwardRef<ImageCanvasRef, ImageCanvasProps>(
  ({ config, onImageReady, setCanDownload }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    const drawCanvas = useCallback(async () => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      setCanDownload(false); // Disable download until all images are loaded and drawn

      // Gradient Background
      const gradient = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
      gradient.addColorStop(0, '#fcfcfc'); // Even lighter grey
      gradient.addColorStop(1, '#f2f2f2'); // Slightly darker light grey
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // Subtle background pattern overlay (to hint at reference image texture)
      ctx.fillStyle = 'rgba(230, 230, 230, 0.1)'; // Very light grey with low opacity
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // Load images
      const loadImage = (url: string | null): Promise<HTMLImageElement | null> => {
        return new Promise((resolve) => {
          if (!url) {
            resolve(null);
            return;
          }
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = () => {
            console.error('Failed to load image:', url);
            resolve(null);
          };
          img.src = url;
        });
      };

      const [
        candidate1Photo,
        candidate1Logo,
        candidate2Photo,
        candidate2Logo,
        appLogo, // Load the new app logo
      ] = await Promise.all([
        loadImage(config.candidate1.processedPhotoBase64 || config.candidate1.photoBase64), // Prioritize processed photo
        loadImage(config.candidate1.logoBase64),
        loadImage(config.candidate2.processedPhotoBase64 || config.candidate2.photoBase64), // Prioritize processed photo
        loadImage(config.candidate2.logoBase64),
        loadImage(APP_LOGO_BASE64), // Load the app logo
      ]);

      // Draw Custom Top Stripe
      const topStripeHeight = CANVAS_HEIGHT * 0.05; // Fixed height for the stripe
      drawTopStripe(ctx, topStripeHeight);

      // Draw the App Logo in the top-left
      if (appLogo) {
        ctx.save();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.3)'; // Subtle shadow for the logo
        ctx.shadowBlur = 8;
        ctx.shadowOffsetX = 3;
        ctx.shadowOffsetY = 3;

        const logoWidth = CANVAS_WIDTH * APP_LOGO_WIDTH_RATIO;
        const logoHeight = (appLogo.height / appLogo.width) * logoWidth; // Maintain aspect ratio
        const logoX = CANVAS_WIDTH * APP_LOGO_LEFT_MARGIN_RATIO;
        const logoY = CANVAS_HEIGHT * APP_LOGO_TOP_MARGIN_RATIO;

        ctx.drawImage(appLogo, logoX, logoY, logoWidth, logoHeight);
        ctx.restore(); // Reset shadow
      }


      // Draw Custom Vote Logo below the stripe
      const voteLogoBuffer = CANVAS_HEIGHT * 0.01; // Small buffer below stripe
      const voteLogoY = topStripeHeight + voteLogoBuffer;
      const voteLogoWidth = CANVAS_WIDTH * 0.4; // Adjusted width for new logo
      const voteLogoHeight = CANVAS_HEIGHT * 0.2; // Adjusted height for new vertical canvas (was 0.25)
      const voteLogoX = (CANVAS_WIDTH - voteLogoWidth) / 2;

      drawVoteLogo(ctx, voteLogoX, voteLogoY, voteLogoWidth, voteLogoHeight);

      // Calculate the bottom-most point of the combined top elements
      const topElementsBottom = voteLogoY + voteLogoHeight + CANVAS_HEIGHT * 0.02; // Add a small buffer below vote logo

      // Main Red Border
      const mainBorderPaddingX = CANVAS_WIDTH * 0.035;
      const mainContentX = mainBorderPaddingX;
      // CRITICAL FIX: Ensure mainContentY is below the new top stripe and custom vote logo
      const mainContentY = topElementsBottom;
      const mainContentWidth = CANVAS_WIDTH - 2 * mainBorderPaddingX;

      // Calculate remaining height for main content
      const bannerHeight = CANVAS_HEIGHT * 0.1;
      const bannerWidth = mainContentWidth;
      const bannerBottomMargin = CANVAS_HEIGHT * 0.03;
      const bannerTopY = CANVAS_HEIGHT - bannerHeight - bannerBottomMargin;
      const mainContentHeight = bannerTopY - mainContentY - CANVAS_HEIGHT * 0.03; // Gap before banner

      ctx.strokeStyle = NEPAL_FLAG_CRIMSON_COLOR;
      ctx.lineWidth = 6;
      ctx.lineJoin = 'miter';
      ctx.strokeRect(mainContentX, mainContentY, mainContentWidth, mainContentHeight);

      // Candidate Frames (inside main red border)
      const frameOuterWidth = mainContentWidth * 0.44;
      const frameOuterHeight = mainContentHeight * 0.47;
      const frameSpacingHorizontal = mainContentWidth * 0.02; // Space from main border edges
      const frameTopMargin = mainContentHeight * 0.04;

      const cand1OuterFrameX = mainContentX + frameSpacingHorizontal;
      const cand1OuterFrameY = mainContentY + frameTopMargin;
      const cand2OuterFrameX = mainContentX + mainContentWidth - frameSpacingHorizontal - frameOuterWidth;
      const cand2OuterFrameY = cand1OuterFrameY;

      // Outer Red Frames with Shadow
      ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetX = 3;
      ctx.shadowOffsetY = 3;

      ctx.strokeStyle = NEPAL_FLAG_CRIMSON_COLOR;
      ctx.lineWidth = 6;
      ctx.strokeRect(cand1OuterFrameX, cand1OuterFrameY, frameOuterWidth, frameOuterHeight);
      ctx.strokeRect(cand2OuterFrameX, cand2OuterFrameY, frameOuterWidth, frameOuterHeight);

      // Reset shadow for inner elements
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;

      // Inner Black Frames (now blue)
      const innerFramePadding = 5;
      const frameInnerWidth = frameOuterWidth - 2 * innerFramePadding;
      const frameInnerHeight = frameOuterHeight - 2 * innerFramePadding;

      const cand1InnerFrameX = cand1OuterFrameX + innerFramePadding;
      const cand1InnerFrameY = cand1OuterFrameY + innerFramePadding;
      const cand2InnerFrameX = cand2OuterFrameX + innerFramePadding;
      const cand2InnerFrameY = cand2OuterFrameY + innerFramePadding;

      ctx.strokeStyle = NEPAL_FLAG_BLUE_COLOR;
      ctx.lineWidth = 3;
      ctx.strokeRect(cand1InnerFrameX, cand1InnerFrameY, frameInnerWidth, frameInnerHeight);
      ctx.strokeRect(cand2InnerFrameX, cand2InnerFrameY, frameInnerWidth, frameInnerHeight);

      // Draw Candidate Photos (inside inner black frame)
      const photoPadding = 5;
      const photoWidth = frameInnerWidth - 2 * photoPadding;
      const photoHeight = frameInnerHeight - 2 * photoPadding;

      if (candidate1Photo) {
        ctx.drawImage(candidate1Photo, cand1InnerFrameX + photoPadding, cand1InnerFrameY + photoPadding, photoWidth, photoHeight);
      }
      if (candidate2Photo) {
        ctx.drawImage(candidate2Photo, cand2InnerFrameX + photoPadding, cand2InnerFrameY + photoPadding, photoWidth, photoHeight);
      }

      // Draw Party Logos (inside white circle, within red frame)
      const logoCircleRadius = frameOuterWidth * 0.09;
      const logoCirclePadding = frameOuterWidth * 0.02;
      const logoImageScale = 0.7; // Scale logo to fit well inside the circle

      // Candidate 1 Logo
      const cand1LogoCircleX = cand1OuterFrameX + logoCirclePadding + logoCircleRadius;
      const cand1LogoCircleY = cand1OuterFrameY + logoCirclePadding + logoCircleRadius;
      ctx.beginPath();
      ctx.arc(cand1LogoCircleX, cand1LogoCircleY, logoCircleRadius, 0, Math.PI * 2);
      ctx.fillStyle = NEPAL_FLAG_WHITE_COLOR; // White circle background
      ctx.fill();
      ctx.strokeStyle = '#cccccc'; // Light grey stroke for the circle
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.closePath();
      if (candidate1Logo) {
        const logoSize = logoCircleRadius * 2 * logoImageScale;
        ctx.drawImage(candidate1Logo, cand1LogoCircleX - logoSize / 2, cand1LogoCircleY - logoSize / 2, logoSize, logoSize);
      }

      // Candidate 2 Logo
      const cand2LogoCircleX = cand2OuterFrameX + logoCirclePadding + logoCircleRadius;
      const cand2LogoCircleY = cand2OuterFrameY + logoCirclePadding + logoCircleRadius;
      ctx.beginPath();
      ctx.arc(cand2LogoCircleX, cand2LogoCircleY, logoCircleRadius, 0, Math.PI * 2);
      ctx.fillStyle = NEPAL_FLAG_WHITE_COLOR;
      ctx.fill();
      ctx.strokeStyle = '#cccccc'; // Light grey stroke for the circle
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.closePath();
      if (candidate2Logo) {
        const logoSize = logoCircleRadius * 2 * logoImageScale;
        ctx.drawImage(candidate2Logo, cand2LogoCircleX - logoSize / 2, cand2LogoCircleY - logoSize / 2, logoSize, logoSize);
      }

      // Draw Candidate Name Backgrounds (Red rectangles)
      const nameBgHeight = CANVAS_HEIGHT * 0.06;
      const photoFramesBottomY = cand1OuterFrameY + frameOuterHeight;
      const nameBgWidth = frameOuterWidth;
      const nameBgY = photoFramesBottomY + CANVAS_HEIGHT * 0.02; // Adjusted for taller canvas (was 0.01)

      ctx.fillStyle = NEPAL_FLAG_CRIMSON_COLOR;

      // Candidate 1 Name Background: rounded outer-top-left, outer-bottom-left, sharp inner-top-right, inner-bottom-right
      ctx.beginPath();
      (ctx as any).roundRect(cand1OuterFrameX, nameBgY, nameBgWidth, nameBgHeight, {tl: 5, tr: 0, bl: 5, br: 0});
      ctx.fill();

      // Candidate 2 Name Background: sharp inner-top-left, inner-bottom-left, rounded outer-top-right, outer-bottom-right
      ctx.beginPath();
      (ctx as any).roundRect(cand2OuterFrameX, nameBgY, nameBgWidth, nameBgHeight, {tl: 0, tr: 5, bl: 0, br: 5});
      ctx.fill();

      // Draw "VS" Circle with shadow
      const vsCircleRadius = CANVAS_WIDTH * 0.075; // Slightly larger for more prominent overlap
      const vsCircleX = mainContentX + mainContentWidth / 2;
      const vsCircleY = nameBgY + nameBgHeight / 2; // Perfectly centered vertically with name backgrounds

      ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
      ctx.shadowBlur = 12;
      ctx.shadowOffsetX = 4;
      ctx.shadowOffsetY = 4;

      ctx.beginPath();
      ctx.arc(vsCircleX, vsCircleY, vsCircleRadius, 0, Math.PI * 2);
      ctx.fillStyle = NEPAL_FLAG_CRIMSON_COLOR;
      ctx.fill();
      ctx.strokeStyle = NEPAL_FLAG_WHITE_COLOR;
      ctx.lineWidth = 4;
      ctx.stroke();

      // Reset shadow for VS text
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;

      ctx.font = `bold ${vsCircleRadius * 0.8}px Arial`;
      ctx.fillStyle = NEPAL_FLAG_WHITE_COLOR;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('VS', vsCircleX, vsCircleY + 2); // Adjust for slight vertical centering correction


      // Draw Candidate Names (White text on red background)
      ctx.font = `bold ${CANVAS_WIDTH * 0.038}px Arial`;
      ctx.fillStyle = NEPAL_FLAG_WHITE_COLOR;
      ctx.textBaseline = 'middle';

      const cand1NameX = cand1OuterFrameX + nameBgWidth / 2;
      const cand2NameX = cand2OuterFrameX + nameBgWidth / 2;

      ctx.fillText(config.candidate1.name || 'Candidate 1', cand1NameX, nameBgY + nameBgHeight / 2);
      ctx.fillText(config.candidate2.name || 'Candidate 2', cand2NameX, nameBgY + nameBgHeight / 2);

      // Draw Constituency Info (now blue)
      const vsCircleBottomY = vsCircleY + vsCircleRadius;
      const constituencyY = vsCircleBottomY + CANVAS_HEIGHT * 0.05; // Adjusted for taller canvas (was 0.035)
      ctx.font = `bold ${CANVAS_WIDTH * 0.05}px Arial`;
      ctx.fillStyle = NEPAL_FLAG_BLUE_COLOR;
      ctx.fillText(config.constituencyName || 'Constituency', mainContentX + mainContentWidth / 2, constituencyY);

      ctx.font = `${CANVAS_WIDTH * 0.032}px Arial`;
      ctx.fillStyle = NEPAL_FLAG_BLUE_COLOR;
      ctx.fillText(config.constituencyNumber || 'Constituency-X', mainContentX + mainContentWidth / 2, constituencyY + CANVAS_HEIGHT * 0.04);


      // Draw Bottom Banner Text ("महा-भिडन्त") with shadow
      const bannerX = (CANVAS_WIDTH - bannerWidth) / 2;
      const bannerY = bannerTopY;

      ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetX = 4;
      ctx.shadowOffsetY = 4;

      ctx.fillStyle = NEPAL_FLAG_CRIMSON_COLOR;
      ctx.fillRect(bannerX, bannerY, bannerWidth, bannerHeight);

      // Reset shadow for text inside banner
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;

      ctx.font = `bold ${CANVAS_WIDTH * 0.055}px Arial`;
      ctx.fillStyle = NEPAL_FLAG_WHITE_COLOR;
      ctx.textBaseline = 'middle';
      ctx.fillText(NEPAL_ELECTION_TITLE, bannerX + bannerWidth / 2, bannerY + bannerHeight / 2);


      const imageUrl = canvas.toDataURL('image/png');
      onImageReady(imageUrl);
      setCanDownload(true);
    }, [config, onImageReady, setCanDownload]);

    useEffect(() => {
      drawCanvas();
    }, [drawCanvas]);

    const downloadImage = useCallback(() => {
      const canvas = canvasRef.current;
      if (canvas) {
        const link = document.createElement('a');
        link.download = 'nepal-election-post.png';
        link.href = canvas.toDataURL('image/png');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    }, []);

    useImperativeHandle(ref, () => ({
      downloadImage,
    }));

    // Polyfill for CanvasRenderingContext2D.roundRect if not available
    useEffect(() => {
      if (CanvasRenderingContext2D && !(CanvasRenderingContext2D.prototype as any).roundRect) {
        (CanvasRenderingContext2D.prototype as any).roundRect = function (x: number, y: number, width: number, height: number, radius: any) {
          if (typeof radius === 'undefined') {
            radius = 0;
          }
          if (typeof radius === 'number') {
            radius = {tl: radius, tr: radius, br: radius, bl: radius};
          } else {
            const defaultRadius = {tl: 0, tr: 0, br: 0, bl: 0};
            for (const side in defaultRadius) {
              (radius as any)[side] = (radius as any)[side] || defaultRadius[side];
            }
          }
          this.beginPath();
          this.moveTo(x + (radius as any).tl, y);
          this.lineTo(x + width - (radius as any).tr, y);
          this.quadraticCurveTo(x + width, y, x + width, y + (radius as any).tr);
          this.lineTo(x + width, y + height - (radius as any).br);
          this.quadraticCurveTo(x + width, y + height, x + width - (radius as any).br, y + height);
          this.lineTo(x + (radius as any).bl, y + height);
          this.quadraticCurveTo(x, y + height, x, y + height - (radius as any).bl);
          this.lineTo(x, y + (radius as any).tl);
          this.quadraticCurveTo(x, y, x + (radius as any).tl, y);
          this.closePath();
          return this;
        };
      }
    }, []);

    return (
      <div className="relative border-2 border-gray-300 rounded-lg shadow-md overflow-hidden">
        <canvas
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          className="w-full h-auto max-w-[500px] mx-auto block" // Responsive scaling
        ></canvas>
      </div>
    );
  }
);

export default ImageCanvas;