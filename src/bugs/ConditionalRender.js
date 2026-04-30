import { useMemo, useState } from "react";
import { Box, Button, Heading, Text } from "grommet";
import { AddCircle, SubtractCircle } from "grommet-icons";

import Template from "./BugPageTemplate";
import { calculateDiscount } from "../product-service";
import { expect, useBugTestOnce } from "./tests";

const Bug = () => {
  return (
    <Template bug={bug}>
      <ConfoundingCricket />
    </Template>
  );
};

const ConfoundingCricket = () => {
  // FIX: Quantity is the ONLY source of truth for this component.
  // The price is DERIVED from quantity using useMemo to avoid recalculation.
  const [quantity, setQuantity] = useState(1);

  // FIX: Use useMemo to cache expensive currency parsing.
  // This only recalculates if bug.price changes (which it doesn't).
  const unitAmount = useMemo(() => parseCurrencyAsAmount(bug.price), []);

  // FIX: Derive subtotalAmount from quantity. Memoize to avoid recalc on every render.
  const subtotalAmount = useMemo(() => quantity * unitAmount, [quantity, unitAmount]);

  // FIX: Derive the displayed price from subtotalAmount.
  // Before: price was stored in state AND recalculated in a child effect → cascading re-renders.
  // Now: it's computed here and passed down as a prop → no re-render loops.
  const price = useMemo(() => formatAsCurrency(subtotalAmount), [subtotalAmount]);

  return (
    <>
      <Heading level={3}>{bug.name}</Heading>
      <Text size="large" weight="bold">
        {price}
      </Text>
      <QuantityPicker quantity={quantity} setQuantity={setQuantity} subtotalAmount={subtotalAmount} />
    </>
  );
};

function QuantityPicker({ quantity, setQuantity, subtotalAmount }) {
  useBugTestOnce("should be able to update quantity to 50", ({ findByTestId }) => {
    expect(parseInt(findByTestId("quantity").innerText, 10)).to.be.gte(50);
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

      {quantity > 10 ? (
        <VolumeDiscount subtotalAmount={subtotalAmount} quantity={quantity} />
      ) : null}
    </Box>
  );
}

function VolumeDiscount({ subtotalAmount, quantity }) {
  const discount = calculateDiscount(quantity);
  const savings = formatAsCurrency(subtotalAmount * discount);

  return (
    <Text data-test="discount" color="text-ok">
      Volume discount applies: {discount * 100}% (save {savings}!)
    </Text>
  );
}

function formatAsCurrency(amount) {
  return (amount / 100).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });
}

function parseCurrencyAsAmount(currency) {
  const amount = Number(currency.replace(/[^0-9.-]+/g, "")) * 100;

  return amount;
}

export const bug = {
  title: "Conditional Render",
  subtitle:
    "this confounding cricket may only appear when conditional rendering logic runs",
  name: "Confounding Cricket",
  price: "$5.99",
  route: "/bug/conditional",
  component: Bug,
};

export default Bug;
