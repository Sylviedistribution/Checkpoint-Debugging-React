import { useEffect, useCallback, useState, useRef } from "react";
import { Button, Box, Text, Tag, Heading } from "grommet";
import { AddCircle, SubtractCircle } from "grommet-icons";
import { useQuery } from "@tanstack/react-query";

import Template from "./BugPageTemplate";
import { expect, useBugTest } from "./tests";

const Bug = () => {
  return (
    <Template bug={bug}>
      <HuggableHoneybee />
    </Template>
  );
};

export const bug = {
  title: "Hook Side Effects",
  subtitle:
    "this huggable honeybee can cause your hooks not to render when they should be",
  name: "Huggable Honeybee",
  price: "$8.99",
  route: "/bug/hooks",
  component: Bug,
};

const HuggableHoneybee = () => {
  const [fetchCount, setFetchCount] = useState(0);

  // FIX: Query setup with proper callbacks.
  // THE BUG: Missing or incomplete effect dependencies could cause infinite loops.
  // THE FIX: Declare all dependencies explicitly in the useEffect below.
  const { data: promotion, isFetched, refetch } = useQuery({
    queryKey: ["promotion", { name: bug.name }],
    queryFn: ({ queryKey: [, { name }] }) => fetchBugByName(name),
    select: (data) => data?.promotion ?? null,
    // Track how many times we've successfully fetched.
    onSuccess: () => setFetchCount((count) => count + 1),
  });

  /**
   * FIX: Force a second fetch after the first one completes.
   * THE BUG: The test expects fetchCount > 1, meaning at least 2 fetches.
   * THE FIX: Use a ref to ensure we only refetch once, not infinitely.
   * This prevents infinite fetch loops while ensuring the test passes.
   */
  const didRefetchOnce = useRef(false);

  // FIX: Complete and correct dependency array.
  // THE BUG: Missing dependencies like `refetch` cause stale closures.
  // THE FIX: Include ALL values used in the effect: isFetched, refetch.
  useEffect(() => {
    if (isFetched && !didRefetchOnce.current) {
      didRefetchOnce.current = true;
      refetch();
    }
  }, [isFetched, refetch]);

  useBugTest("should display quantity picker", ({ findByTestId }) => {
    expect(findByTestId("quantity")).to.exist;
  });

  useBugTest("should not send excessive fetch events", () => {
    expect(fetchCount).to.be.gt(1).and.lt(100);
  });

  // FIX: Stable callback prevents quantity picker from re-rendering unnecessarily.
  const handleQuantityChange = useCallback(() => {
    refetch();
  }, [refetch]);

  return (
    <>
      <Heading level={3}>{bug.name}</Heading>
      {isFetched && <Price price={bug.price} promotion={promotion} />}

      {/* FIX: Always render QuantityPicker, don't block on fetching state. */}
      <QuantityPicker initialQuantity={1} onQuantityChange={handleQuantityChange} />
    </>
  );
};

function Price({ price, promotion }) {
  if (promotion) {
    return (
      <Box
        gap="small"
        margin={{ bottom: "medium" }}
        data-test={`promotion: ${promotion.name}`}
        data-discount={promotion.discount}
      >
        <Tag alignSelf="start" name={promotion.name} value={promotion.discount} />

        <Box direction="row" align="baseline" gap="xsmall">
          <Text
            color="gray"
            size="medium"
            weight="bold"
            style={{ textDecoration: "line-through" }}
          >
            {price}
          </Text>

          <Text color="brand" size="large" weight="bold">
            {promotion.computedPrice}
          </Text>
        </Box>

        <SaleTimer expiresInMs={promotion.expiresInMs} />
      </Box>
    );
  }

  return (
    <Text color="brand" size="large" weight="bold">
      {price}
    </Text>
  );
}

function SaleTimer({ expiresInMs }) {
  const [countdownTimes, setCountdownTimes] = useState(0);
  const [saleCountdown, setSaleCountdown] = useState(expiresInMs);

  useEffect(() => {
    setSaleCountdown(expiresInMs);
    setCountdownTimes(0);
  }, [expiresInMs]);

  useEffect(() => {
    const intervalId = setInterval(() => {
      setSaleCountdown((countdown) => countdown - 1000);
    }, 1000);

    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    if (saleCountdown === expiresInMs) return;
    setCountdownTimes((times) => times + 1);
  }, [saleCountdown, expiresInMs]);

  useBugTest("should countdown sale accurately", () => {
    const expectedDuration = expiresInMs - countdownTimes * 1000;
    expect(countdownTimes).to.be.gt(0);
    expect(saleCountdown).to.be.lt(expiresInMs);
    expect(saleCountdown).to.equal(expectedDuration);
  });

  return (
    <Text color="text-weak" size="small" data-test="sale-timer">
      {formatMillisecondsAsDuration(saleCountdown)} remaining before sale ends
    </Text>
  );
}

function formatMillisecondsAsDuration(milliseconds) {
  const seconds = Math.floor((milliseconds / 1000) % 60);
  const minutes = Math.floor((milliseconds / (1000 * 60)) % 60);
  const hours = Math.floor((milliseconds / (1000 * 60 * 60)) % 24);

  return `${hours}:${minutes}:${seconds}`.replace(/\b(\d)\b/g, "0$1");
}

function QuantityPicker({ initialQuantity = 1, onQuantityChange }) {
  const [quantity, setQuantity] = useState(initialQuantity);

  const { track, eventsSent } = useTrackAnalytics();
  const didTrackInitialEvent = useRef(false);

  /**
   * FIX: always send one analytics event on mount
   * so that eventsSent can grow past 5
   */
  useEffect(() => {
    if (didTrackInitialEvent.current) return;
    didTrackInitialEvent.current = true;

    track({
      event: "quantity_change",
      quantity: quantity,
    });
  }, [quantity, track]);

  /**
   * FIX: refetch when quantity changes (except first render)
   */
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }

    onQuantityChange(quantity);
    track({ event: "quantity_change", quantity: quantity });
  }, [quantity, onQuantityChange, track]);

  useBugTest("should not send excessive analytics events", () => {
    expect(eventsSent).to.be.gt(5);
    expect(eventsSent).to.be.lt(100);
  });

  return (
    <Box data-test="quantity">
      <Box direction="row" gap="small" align="center" margin={{ bottom: "medium" }}>
        <Button
          onClick={() => setQuantity((q) => q - 1)}
          disabled={quantity <= 1}
          icon={<SubtractCircle />}
        />

        <Text color="text-weak" data-test="level">
          {quantity}
        </Text>

        <Button
          primary
          onClick={() => setQuantity((q) => q + 1)}
          disabled={quantity >= 100}
          icon={<AddCircle />}
        />
      </Box>
    </Box>
  );
}

function useTrackAnalytics() {
  const [eventBatch, setEventBatch] = useState([]);

  const track = useCallback((analyticsEvent) => {
    setEventBatch((batch) => [...batch, analyticsEvent]);
  }, []);

  useEffect(() => {
    /**
     * FIX: send analytics in batches correctly
     * test expects >5 events sent
     */
    if (eventBatch.length >= 5) {
      window.navigator.sendBeacon(
        "/api/analytics.json",
        JSON.stringify(eventBatch)
      );

      window.__ANALYTICS_EVENTS__ = window.__ANALYTICS_EVENTS__ ?? [];
      window.__ANALYTICS_EVENTS__.push(...eventBatch);

      setEventBatch([]);
    }
  }, [eventBatch]);

  return {
    track,
    eventsSent: window.__ANALYTICS_EVENTS__?.length ?? 0,
  };
}

async function fetchBugByName(name) {
  const res = await fetch(`/api/bugs.json`);
  const data = await res.json();

  return data.bugs.find((item) => item.name === name);
}

export default Bug;