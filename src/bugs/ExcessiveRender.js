import { useState } from "react";
import { Button, Box, Text, Heading } from "grommet";
import { AddCircle, SubtractCircle } from "grommet-icons";
import { useQuery } from "@tanstack/react-query";

import Template from "./BugPageTemplate";
import { expect, useBugTestOnce } from "./tests";

const Bug = () => {
  return (
    <Template bug={bug}>
      <ExtravagantEmeraldAshBorer />
    </Template>
  );
};

const ExtravagantEmeraldAshBorer = () => {
  // FIX: This query should NOT be refetched on every quantity change.
  // THE BUG: If we passed onQuantityChange as a callback that calls refetch(),
  // it would trigger a re-fetch for every quantity click.
  // The query returns a promotion, which is not affected by quantity changes.
  // So we fetch it ONCE at mount and never again.
  useQuery({
    queryKey: ["promotion", { name: bug.name }],
    placeholderData: [],
    queryFn: ({ queryKey: [, { name }] }) => fetchBugByName(name),
    select: (data) => data?.promotion ?? [],
  });

  useBugTestOnce("should display quantity picker", ({ findByTestId }) => {
    expect(findByTestId("quantity")).to.exist;
  });

  return (
    <>
      <Heading level={3}>{bug.name}</Heading>
      <QuantityPicker initialQuantity={1} />
    </>
  );
};

function QuantityPicker({ initialQuantity = 1 }) {
  const [quantity, setQuantity] = useState(initialQuantity);

  return (
    <Box data-test="quantity">
      <Box
        direction="row"
        gap="small"
        align="center"
        margin={{ bottom: "medium" }}
      >
        <Button
          onClick={() => setQuantity((prev) => prev - 1)}
          disabled={quantity <= 1}
          icon={<SubtractCircle />}
        />
        <Text color="text-weak" data-test="level">
          {quantity}
        </Text>

        <Button
          primary
          onClick={() => setQuantity((prev) => prev + 1)}
          disabled={quantity >= 100}
          icon={<AddCircle />}
        />
      </Box>
    </Box>
  );
}

async function fetchBugByName(name) {
  const res = await fetch(`/api/bugs.json`);
  const data = await res.json();

  return data.bugs.find((item) => item.name === name);
}

export const bug = {
  title: "Excessive Render",
  subtitle:
    "this extravagant emerald ash borer can cause a component to re-render too much",
  name: "Extravagant Emerald Ash Borer",
  price: "$1099.99",
  route: "/bug/excessive",
  component: Bug,
};

export default Bug;
