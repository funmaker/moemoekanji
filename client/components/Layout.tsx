import React, { useCallback, useEffect } from "react";
import { css } from "@mui/styled-engine";
import { useLocation } from "wouter";
import { AppBar, ButtonProps, keyframes, styled, Tab, Tabs } from "@mui/material";
import { transientOptions } from "../helpers/utils";
import useMeasure from "../hooks/useMeasure";
import Furigana from "./Furigana";

const MOBILE_WIDTH = 800;
const MIN_WIDTH = 800;
const MIN_HEIGHT = 600;
const REM = 16;

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { rect, ref } = useMeasure();
  const compact = rect ? rect.width < MOBILE_WIDTH : false;
  const scale = rect ? Math.min(rect.width / MIN_WIDTH, rect.height / MIN_HEIGHT, 1.0) : 1.0;
  const [location, navigate] = useLocation();
  
  const onNavigate = useCallback((ev: React.SyntheticEvent, location: string) => {
    console.log(location);
    ev.preventDefault();
    navigate(location);
  }, [navigate]);
  
  useEffect(() => {
    document.documentElement.style.fontSize = `${REM * scale}px`;
  }, [scale]);
  
  return (
    <StyledLayout $compact={compact}
                  ref={ref}>
      <Sidebar color="secondary" position="sticky">
        <Tabs orientation="vertical"
              variant="scrollable"
              textColor="inherit"
              value={location}
              onChange={onNavigate}>
          <NavTab value="/">
            <Furigana under="moe moe kanji" serif weight={700}>萌[も]え 萌[も]え 漢[かん] 字[じ]</Furigana>
          </NavTab>
          <NavTab value="/kana">
            <Furigana under="kana" serif weight={700}>仮[か]名[な]</Furigana>
          </NavTab>
          <NavTab value="/kanji">
            <Furigana under="kanji" serif weight={700}>漢[かん]字[じ]</Furigana>
          </NavTab>
        </Tabs>
      </Sidebar>
      <PageWrap>
        {children}
      </PageWrap>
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
    </StyledLayout>
  );
}

interface NavButtonProps extends ButtonProps {
  value: string;
}

function NavTab({ value, children, ...rest }: NavButtonProps) {
  return <StyledTab value={value}
                    component="a"
                    href={value}
                    label={children}
                    tabIndex={0}
                    {...rest}
                    onClick={preventDefault} />;
}

const preventDefault = (ev: React.SyntheticEvent) => ev.preventDefault();

const StyledLayout = styled("div", transientOptions)<{ $compact: boolean }>`
  position: relative;
  display: flex;
  align-items: start;
  justify-content: center;
  min-height: 100%;
  z-index: 0;
  background: #2D2D2D;
  
  ${props => props.$compact} {
    // TODO: mobile
  }
`;

const sidebarAnim = keyframes`
  0%   { filter: hue-rotate(0); }
  100% { filter: hue-rotate(360deg); }
`;

const Sidebar = styled(AppBar)`
  flex: 0 0 13rem;
  width: 13rem;
  height: 100vh;
  background-image: url("/static/images/pattern-footer.png");
  animation: ${sidebarAnim} 60s infinite linear;
`;

const StyledTab = styled(Tab)(({ theme }) => css`
  font-size: 1.75rem;
  border-bottom: ${theme.palette.divider} 1px solid;
  padding: 1rem 0;
`) as typeof Tab;

const PageWrap = styled("div")`
  flex: 1 1 0;
  min-height: 100vh;
  padding-top: 2rem;
`;

const StyledBubbles = styled("div")`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: -1;
  pointer-events: none;
  overflow: hidden;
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

