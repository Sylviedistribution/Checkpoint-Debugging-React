import { useState, memo, useTransition } from "react";
import { Box, Button, Heading, Text } from "grommet";

import Template from "./BugPageTemplate";
import { expect, useBugTestOnce } from "./tests";

const Bug = () => {
  return (
    <Template bug={bug}>
      <LovableLadybug />
    </Template>
  );
};

const LovableLadybug = () => {
  const [tabIndex, setTabIndex] = useState(0);
  const [canCatch, setCanCatch] = useState(false);

  // FIX: useTransition allows us to mark expensive updates as non-blocking.
  // When switching to the "Reviews" tab (tabIndex === 1), React will render it in the background
  // without freezing the UI. The user can still interact with the component while reviews are loading.
  // isPending tells us if the background update is still running.
  const [isPending, startTransition] = useTransition();

  function onTabChange(tabIndex) {
    if (tabIndex === 1) {
      setCanCatch(true);
      // FIX: Wrap the expensive state update in startTransition.
      // This tells React: "This update is expensive, do it in the background."
      startTransition(() => {
        setTabIndex(tabIndex);
      });
      return;
    }

    setTabIndex(tabIndex);
  }

  useBugTestOnce(
    "should be able to catch while loading reviews",
    ({ findByTestId }) => {
      expect(canCatch).to.be.true;
      expect(findByTestId("reviews")).not.to.exist;
    }
  );

  return (
    <>
      <Heading level={3}>{bug.name}</Heading>
      <Price price={bug.price} />
      <Box gap="small" direction="row" alignSelf="center" margin="medium">
        <Button
          primary={tabIndex === 0}
          label="Details"
          onClick={() => onTabChange(0)}
        />
        <Button
          primary={tabIndex === 1}
          label="Reviews"
          onClick={() => onTabChange(1)}
        />
      </Box>
      {tabIndex === 0 && <TabDetails />}
      {tabIndex === 1 && !isPending && <TabReviews />}
    </>
  );
};

function Price({ price }) {
  return (
    <Text size="large" weight="bold">
      {price}
    </Text>
  );
}

function TabDetails() {
  return <Text>{bug.subtitle}</Text>;
}

const TabReviews = memo(function TabReviews() {

  const reviews = [];

  for (let i = 0; i < 500; i++) {
    reviews.push(<SlowReview key={i} index={i} />);
  }

  return <Box data-test="reviews">{reviews}</Box>;
});

function SlowReview({ index }) {
  let startTime = performance.now();
  while (performance.now() - startTime < 2) {
    // Do nothing for 2 ms to emulate extremely slow code
  }

  return <Text>Some review text {index}</Text>;
}

export const bug = {
  title: "Long-Running Render",
  subtitle:
    "this lovable ladybug doesn't let you schedule state updates during a long render",
  name: "Lovable Ladybug",
  price: "$67.99",
  route: "/bug/long",
  component: Bug,
};

export default Bug;
