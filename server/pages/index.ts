import express from "express";

export const router = express.Router();

router.use((req, res, next) => {
  res.setHeader('Cache-Control', 'max-age=0, no-store');
  
  next();
});

// Pages go here

router.get([
  "/",
  "/test",
  "/kana",
  "/kanji",
  "/words",
  "/grammar",
  "/resources",
], (req, res) => res.react({}));
