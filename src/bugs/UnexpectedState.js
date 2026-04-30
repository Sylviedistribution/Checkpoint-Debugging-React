import { useEffect, useState } from "react";
import { Box, Button, Heading, Text } from "grommet";
import { AddCircle, SubtractCircle } from "grommet-icons";

import Template from "./BugPageTemplate";
import { expect, useBugTest } from "./tests";

const Bug = () => {
  return (
    <Template bug={bug}>
      {/* FIX 1: passage correct des props */}
      <ShySpider level={bug.level} />
    </Template>
  );
};

export const bug = {
  title: "Unexpected State Changes",
  subtitle:
    "this shy spider can cause component state to be wrong at first, updated incorrectly, or even become stale",
  name: "Shy Spider",
  price: "$23.99",
  route: "/bug/state",
  level: 1,
  component: Bug,
};

const ShySpider = (props) => {
  const [purchaseLevel, setPurchaseLevel] = useState(props.level);

  const handleOnLevelChange = (level) => {
    setPurchaseLevel(level);
  };

  useBugTest("should display a level", ({ findByTestId }) => {
    expect(findByTestId("level").innerText).to.match(/Level \d+/);
  });

  useBugTest("should display a purchase summary", ({ findByTestId }) => {
    expect(findByTestId("summary").innerText).to.contain(
      findByTestId("level").innerText.toLowerCase()
    );
  });

  return (
    <>
      <Heading level={3}>{bug.name}</Heading>

      {/* FIX 2: Synchronize the BugAttributes initial level prop with parent state. */}
      <BugAttributes
        initialLevel={purchaseLevel}
        onLevelChange={handleOnLevelChange}
      />

      <PurchaseSummary purchaseLevel={purchaseLevel} />
    </>
  );
};

function BugAttributes({ initialLevel, onLevelChange }) {
  // FIX 1: Maintain a LOCAL copy of the level in this child component.
  // This lets the child control its own rendering while staying in sync with the parent.
  const [currentLevel, setCurrentLevel] = useState(initialLevel);

  // FIX 2: Use useEffect to sync the child's state with parent's prop changes.
  // THE BUG: Without this effect, if the parent level changed, the child wouldn't know.
  // THE FIX: When initialLevel prop changes, update the child's currentLevel state.
  useEffect(() => {
    setCurrentLevel(initialLevel);
  }, [initialLevel]);

  const onLevelUp = () => {
    setCurrentLevel((prev) => {
      const next = prev + 1;
      // FIX 3: Notify the parent of the change immediately using the callback.
      // This keeps both parent and child in sync.
      onLevelChange(next);
      return next;
    });
  };

  const onLevelDown = () => {
    setCurrentLevel((prev) => {
      const next = prev - 1;
      // FIX 3: Same pattern: update parent on every change.
      onLevelChange(next);
      return next;
    });
  };

  return (
    <Box>
      <Box
        direction="row"
        gap="small"
        align="center"
        margin={{ bottom: "medium" }}
      >
        <Button
          onClick={onLevelDown}
          disabled={currentLevel <= 1}
          icon={<SubtractCircle />}
        />

        <Text color="text-weak" data-test="level">
          Level {currentLevel}
        </Text>

        <Button
          primary
          onClick={onLevelUp}
          disabled={currentLevel >= 100}
          icon={<AddCircle />}
        />
      </Box>
    </Box>
  );
}

function PurchaseSummary({ purchaseLevel }) {
  return (
    <>
      <Heading level={3} margin={{ top: "medium" }}>
        summary
      </Heading>

      <Text data-test="summary" color="text-weak">
        You are purchasing a level {purchaseLevel} {bug.name}
      </Text>
    </>
  );
}

export default Bug;