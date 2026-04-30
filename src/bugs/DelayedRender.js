import { useMemo, useState } from "react";
import { Box, Button, Heading, Text } from "grommet";
import { AddCircle, SubtractCircle } from "grommet-icons";

import Template from "./BugPageTemplate";
import { expect, useBugTestOnce } from "./tests";

const Bug = () => {
  return (
    <Template bug={bug}>
      <DapperDragonfly />
    </Template>
  );
};

const DapperDragonfly = () => {
  // FIX: Quantity is the single source of truth.
  const [quantity, setQuantity] = useState(1);

  // FIX: Parse currency once at mount and cache it.
  // The original bug had an expensive loop here that blocked rendering.
  const unitAmount = useMemo(() => parseCurrencyAsAmount(bug.price), []);

  // FIX: Derive price from quantity using memoized calculation.
  // This prevents the "Delayed Render" bug where expensive calculations blocked UI updates.
  const price = useMemo(
    () => formatAsCurrency(quantity * unitAmount),
    [quantity, unitAmount]
  );

  return (
    <>
      <Heading level={3}>{bug.name}</Heading>
      <Text size="large" weight="bold">
        {price}
      </Text>
      <QuantityPicker quantity={quantity} setQuantity={setQuantity} />
    </>
  );
};

function QuantityPicker({ quantity, setQuantity }) {
  useBugTestOnce("should be able to update quantity to 10", ({ findByTestId }) => {
    expect(parseInt(findByTestId("quantity").innerText, 10)).to.be.gte(10);
  });

  return (
    <Box>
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
        <Text color="text-weak" data-test="quantity">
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

function formatAsCurrency(amount) {
  return (amount / 100).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });
}

function parseCurrencyAsAmount(currency) {
  let amount = Number(currency.replace(/[^0-9.-]+/g, "")) * 100;

  /*
  This is a useless loop
  
  for (let i = 0; i < Math.pow(amount, 2); i++) {
      Math.sqrt(i);
  }*/

  return amount;
}

export const bug = {
  title: "Delayed Render",
  subtitle:
    "this dapper dragonfly can cause your components to take longer to render",
  name: "Dapper Dragonfly",
  price: "$35.99",
  route: "/bug/delayed",
  component: Bug,
};

export default Bug;
