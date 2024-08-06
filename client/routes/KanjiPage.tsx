import React, { useCallback, useState } from 'react';
import { Button, Container, Paper, styled } from '@mui/material';
import kanjivg from "../components/kanji/kanjivg";
import Kanji from '../components/kanji/Kanji';
import useGame from "../hooks/useGame";

export default function KanjiPage() {
  const { canvasRef, addObject } = useGame();
  const [selectedKanji, setSelectedKanji] = useState<string | null>(null);
  
  return (
    <Container maxWidth="md">
      <StyledPaper>
        <div>
          {Object.keys(kanjivg).map(kanji => <KanjiButton key={kanji} kanji={kanji} onSelect={setSelectedKanji} />)}
        </div>
        <center>
          {selectedKanji && <Kanji char={selectedKanji} addObject={addObject} />}
        </center>
        <Game ref={canvasRef} />
      </StyledPaper>
    </Container>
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

const StyledPaper = styled(Paper)`
    padding: 2em;
`;

const Game = styled("canvas")`
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
`;
