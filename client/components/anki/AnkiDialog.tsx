import React, { useCallback, useState } from "react";
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogProps, DialogTitle, List, ListItem, ListItemButton, ListItemText, styled, Switch, Typography } from "@mui/material";
import { formatCount } from "../../helpers/utils";
import { ClientError } from "../../helpers/clientError";
import useAsyncCallback from "../../hooks/useAsyncCallback";
import DialogCloseButton from "../DialogCloseButton";
import InnerBackdrop from "../InnerBackdrop";
import Link from "../Link";
import AsyncButton from "../AsyncButton";
import { AnkiError, fetchReviewedWords } from "./ankiConnect";
import useAnkiSave, { AnkiDeck, AnkiSave, getUniqueWords } from "./useAnkiSave";

interface AnkiDialogProps extends Omit<DialogProps, "children" | "onClose"> {
  onClose: () => void;
}

export default function AnkiDialog({ onClose, ...rest }: AnkiDialogProps) {
  const [anki, setAnki] = useAnkiSave();
  const [error, setError] = useState<string | null>(null);
  
  const [onSync, syncing] = useAsyncCallback(async () => {
    setError(null);
    
    try {
      const decks = await fetchReviewedWords();
      
      setAnki(anki => ({
        synced: Date.now(),
        decks: decks.map(deck => ({
          ...deck,
          enabled: anki?.decks?.find(d => d.name === deck.name)?.enabled ?? true,
        })),
      }));
    } catch(error) {
      console.error(error);
      if(error instanceof ClientError) error.cancelNotify();
      
      if(error instanceof AnkiError) setError(error.message);
      else if(error instanceof ClientError && error.response) setError(`AnkiConnect refused the request (${error.status}).`);
      else setError("Unable to reach Anki. Make sure it is running on this device with the AnkiConnect add-on installed, and that your browser allows this website to access local network.");
    }
  }, [setAnki]);
  
  const onDisconnect = useCallback(() => {
    setError(null);
    setAnki(null);
  }, [setAnki]);
  
  const uniqueWords = getUniqueWords(anki).length;
  
  return (
    <Dialog maxWidth="sm" fullWidth {...rest} onClose={onClose}>
      <DialogTitle>
        AnkiConnect
        <DialogCloseButton onClick={onClose} />
      </DialogTitle>
      <StyledContent>
        <Typography color="textSecondary">
          Import words from your Anki decks. You need to have Anki running on this device with
          {" "}<Link to="https://ankiweb.net/shared/info/2055492159" external>AnkiConnect</Link> add-on installed.
          You will need to resync every time you add new words.
        </Typography>
        {error && <Alert severity="error">{error}</Alert>}
        {anki && anki.decks.length === 0 && <Alert severity="info">No reviewed Japanese words were found in your decks.</Alert>}
        {anki && anki.decks.length > 0 && (
          <div>
            <Typography>
              <b>{formatCount(uniqueWords)}</b> unique words in selected decks
            </Typography>
            <StyledList dense disablePadding>
              {anki.decks.map(deck => <DeckItem key={deck.name} deck={deck} setAnki={setAnki} />)}
            </StyledList>
          </div>
        )}
        {anki && (
          <Typography variant="body2" color="textDisabled">
            Last synced: {new Date(anki.synced).toLocaleString()}
          </Typography>
        )}
      </StyledContent>
      <DialogActions>
        <Button color="secondary" onClick={onClose}>Close</Button>
        {anki && <Button variant="outlined" color="secondary" onClick={onDisconnect}>Disconnect</Button>}
        <AsyncButton variant="contained" color="secondary" onClick={onSync}>{anki ? "Sync Again" : "Sync"}</AsyncButton>
      </DialogActions>
      <InnerBackdrop open={syncing} noDelay />
    </Dialog>
  );
}

interface DeckItemProps {
  deck: AnkiDeck;
  setAnki: SetState<AnkiSave | null>;
}

function DeckItem({ deck: { name, words, enabled }, setAnki }: DeckItemProps) {
  const onToggle = useCallback(() => setAnki(anki => anki && {
    ...anki,
    decks: anki.decks.map(deck =>
      deck.name === name
        ? {
          ...deck,
          enabled: !deck.enabled,
        }
        : deck,
    ),
  }), [name, setAnki]);
  
  return (
    <ListItem disablePadding>
      <ListItemButton component="label" role={undefined} tabIndex={-1}>
        <ListItemText primary={name.replaceAll("::", " › ")}
                      secondary={`${formatCount(words.length)} word${words.length === 1 ? "" : "s"}: ${words.slice(0, 5).join("、")}${words.length > 5 ? "…" : ""}`} />
        <Switch checked={enabled} onChange={onToggle} disableTouchRipple />
      </ListItemButton>
    </ListItem>
  );
}

const StyledContent = styled(DialogContent)`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

// Lets the row highlight extend past the text, while keeping the text aligned with the rest of the dialog
const StyledList = styled(List)`
  margin: 0 -1rem;
`;
