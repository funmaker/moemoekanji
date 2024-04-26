import React, { useCallback, useState } from 'react';
import { Button, keyframes, Paper, styled } from '@mui/material';
import kanjivg from "../components/kanji/kanjivg";
import Kanji from '../components/kanji/Kanji';
import useGame from "../hooks/useGame";

export default function IndexPage() {
  const { canvasRef, addObject } = useGame();
  const [selectedKanji, setSelectedKanji] = useState<string | null>(null);
  
  return (
    <StyledIndexPage>
      <StyledPaper>
        <StyledDiv>
          {Object.keys(kanjivg).map(kanji => <KanjiButton key={kanji} kanji={kanji} onSelect={setSelectedKanji} />)}
        </StyledDiv>
        <center>
          {selectedKanji && <Kanji char={selectedKanji} addObject={addObject} />}
        </center>
        <Game ref={canvasRef} />
      </StyledPaper>
      <StyledBubbles>
        <StyledBubble />
        <StyledBubble />
        <StyledBubble />
        <StyledBubble />
        <StyledBubble />
        <StyledBubble />
        <StyledBubble />
        <StyledBubble />
        <StyledBubble />
        <StyledBubble />
      </StyledBubbles>
    </StyledIndexPage>
  );
}

interface KanjiButtonProps {
  kanji: string;
  onSelect: (kanji: string) => void;
}

function KanjiButton({ kanji, onSelect }: KanjiButtonProps) {
  const onClick = useCallback(() => onSelect(kanji), [kanji, onSelect]);
  
  return (
    <Button key={kanji} variant="text" onClick={onClick}>
      {kanji}
    </Button>
  );
}

const StyledDiv = styled("div")`
    display: flex;
    flex-wrap: wrap;
    max-height: 8em;
    max-width: 40em;
    overflow: auto;
    & > * {
      padding: 0.125em 0.25em !important;
      min-width: 2.5em !important;
      margin: 0.25em 0.25em;
      background: #aaa;
    }
`;

const StyledPaper = styled(Paper)`
    padding: 0.5em;
`;

const StyledIndexPage = styled("div")`
  position: fixed;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(to bottom right, #50a3a2 0%, #53e3a6 100%);
`;

const Game = styled("canvas")`
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
`;

const StyledBubbles = styled("div")`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: -1;
  pointer-events: none;
`;

const bubbleAnim = keyframes`
  0%   { transform: translateY(0); }
  100% { transform: translateY(-130vh) rotate(600deg); }
`;

const StyledBubble = styled("div")`
  position: absolute;
  display: block;
  width: 40px;
  height: 40px;
  background-color: rgba(255, 255, 255, 0.75);
  opacity: 0.15;
  bottom: -160px;
  animation: ${bubbleAnim} 25s infinite;
  transition-timing-function: linear;
  
  &:nth-of-type(1) {
    left: 10%;
  }
  
  &:nth-of-type(2) {
    left: 20%;
    width: 80px;
    height: 80px;
    animation-delay: 2s;
    animation-duration: 17s;
  }
  
  &:nth-of-type(3) {
    left: 25%;
    animation-delay: 4s;
  }
  
  &:nth-of-type(4) {
    left: 40%;
    width: 60px;
    height: 60px;
    animation-duration: 22s;
    opacity: 0.25;
  }
  
  &:nth-of-type(5) {
    left: 70%;
  }
  
  &:nth-of-type(6) {
    left: 80%;
    width: 120px;
    height: 120px;
    animation-delay: 3s;
    opacity: 0.2;
  }
  
  &:nth-of-type(7) {
    left: 32%;
    width: 160px;
    height: 160px;
    animation-delay: 7s;
  }
  
  &:nth-of-type(8) {
    left: 55%;
    width: 20px;
    height: 20px;
    animation-delay: 15s;
    animation-duration: 40s;
  }
  
  &:nth-of-type(9) {
    left: 25%;
    width: 10px;
    height: 10px;
    animation-delay: 2s;
    animation-duration: 40s;
    opacity: 0.30;
  }
  
  &:nth-of-type(10) {
    left: 90%;
    width: 160px;
    height: 160px;
    animation-delay: 11s;
  }
`;

