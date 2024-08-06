import React, { useCallback, useState } from 'react';
import { Button, Container, Divider, Paper, styled } from '@mui/material';
import kanjivg from "../components/kanji/kanjivg";
import Kanji from '../components/kanji/Kanji';
import useGame from "../hooks/useGame";

export default function KanjiPage() {
  const { canvasRef, addObject } = useGame();
  const [selectedKanji, setSelectedKanji] = useState<string | null>(null);
  
  return (
    <Container maxWidth="md">
      <StyledPaper>
        <ButtonsWrap>
          {Object.keys(kanjivg).map(kanji => <KanjiButton key={kanji} kanji={kanji} onSelect={setSelectedKanji} />)}
        </ButtonsWrap>
        <Divider flexItem />
        {selectedKanji && <Kanji char={selectedKanji} addObject={addObject} />}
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
    <StyledKanjiButton key={kanji} variant="text" onClick={onClick}>
      {kanji}
    </StyledKanjiButton>
  );
}

const ButtonsWrap = styled("div")`
  display: flex;
  flex-wrap: wrap;
  max-height: 8em;
  overflow-y: auto;
  margin: -0.5rem -0.5rem 0;
  padding: 0.5rem;
`;

const StyledPaper = styled(Paper)`
  padding: 0.5rem;
  display: flex;
  flex-direction: column;
  align-items: center;
`;

const StyledKanjiButton = styled(Button)`
  padding: 0.125em 0.25em;
  min-width: 2.5em;
  margin: 0.25em 0.25em;
`;

const Game = styled("canvas")`
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
`;
