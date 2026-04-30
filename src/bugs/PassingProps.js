import { useState } from "react";
import { Button, Heading, Text, Box, ThumbsRating } from "grommet";
import { AddCircle, SubtractCircle } from "grommet-icons";

import Template from "./BugPageTemplate";
import { expect, useBugTest, useBugTestOnce } from "./tests";

/**
 * ⚠️ IMPORTANT:
 * bug MUST be defined BEFORE being used in JSX if you want to avoid TDZ issues.
 * BUT here we keep it below safely because JS hoisting is not applied to const.
 * The safe fix is: ensure Bug is defined before export usage OR move bug above.
 */

const Bug = () => {
  // Initial state coming from props passed into PilferingPillbug
  const initialState = {
    liked: null,
    likedBy: ["Bugcatcher Laura", "Grubeater Kelly"],
    level: 1,
  };

  return (
    <Template bug={bug}>
      <PilferingPillbug {...initialState} />
    </Template>
  );
};

/**
 * BUG OBJECT
 * Used by Template + UI display
 */
export const bug = {
  title: "Passing Props",
  subtitle:
    "this pilfering pillbug can cause confusion and chaos when trying to modify props or state",
  name: "Pilfering Pillbug",
  price: "$7.99",
  route: "/bug/pilfering-pillbug",
  component: Bug,
};

/**
 * MAIN COMPONENT
 * Handles:
 * - level state
 * - like state
 * - likedBy list
 */
const PilferingPillbug = (props) => {

  /**
   * LOCAL STATE INITIALIZATION FROM PROPS
   */
  const [purchaseLevel, setPurchaseLevel] = useState(props.level);

  const [likeStatus, setLikeStatus] = useState(
    props.liked === null ? null : props.liked ? "like" : "dislike"
  );

  const [likedBy, setLikedBy] = useState(props.likedBy);

  /**
   * LEVEL HANDLER
   * Simply updates numeric level
   */
  const handleOnLevelChange = (level) => {
    setPurchaseLevel(level);
  };

  /**
   * LIKE HANDLER (IMPORTANT FIX)
   *
   * THE BUG:
   * Before: The like logic was duplicated and used stale state.
   * The likedBy list would get out of sync with the like status.
   *
   * THE FIX:
   * Centralize the like logic in one place. Use functional state updates
   * with setLikedBy((prev) => ...) to work with fresh state.
   * For each like/dislike action, update the list based on the NEW state.
   */
  const handleOnLikeChange = (likeState) => {

    // Update like status first.
    setLikeStatus(likeState);

    // Update likedBy list based on the NEW like state (functional update).
    // This ensures we always work with the latest value, not a stale closure.
    setLikedBy((prev) => {

      // LIKE → ensure user exists in the list.
      if (likeState === "like") {
        if (prev.includes("Buglearner Anonymous")) return prev;
        return ["Buglearner Anonymous", ...prev];
      }

      // DISLIKE → remove user from the list.
      if (likeState === "dislike") {
        return prev.filter((name) => name !== "Buglearner Anonymous");
      }

      // Fallback for null state.
      return prev;
    });
  };

  /**
   * TEST: purchase summary content correctness
   */
  useBugTest("should display a purchase summary", ({ findByTestId }) => {

    expect(findByTestId("summary").innerText).to.contain(
      findByTestId("level").innerText.toLowerCase()
    );

    if (findByTestId("liked").dataset.liked === "like") {
      expect(findByTestId("summary").innerText).to.match(/you like$/);
    } else if (findByTestId("liked").dataset.liked === "dislike") {
      expect(findByTestId("summary").innerText).to.match(/you dislike$/);
    } else {
      throw Error("Neither like nor dislike");
    }
  });

  /**
   * TEST: heading size must be level 3 (26px)
   */
  useBugTest(
    "should display a level 3 heading for purchase summary",
    ({ findByTestId }) => {
      expect(
        window.getComputedStyle(
          findByTestId("purchaseSummaryHeading")
        ).fontSize
      ).to.equal("26px");
    }
  );

  return (
    <>
      {/* MAIN TITLE */}
      <Heading level={3}>{bug.name}</Heading>

      {/* LIKE COMPONENT */}
      <LikeButton
        liked={likeStatus}
        likedBy={likedBy}
        onLikeChange={handleOnLikeChange}
      />

      {/* LEVEL CONTROL */}
      <BugAttributes
        onLevelChange={handleOnLevelChange}
        level={purchaseLevel}
      />

      {/* SUMMARY ONLY IF LEVEL EXISTS */}
      {purchaseLevel ? (
        <PurchaseSummary
          purchaseLevel={purchaseLevel}
          purchaseLikability={likeStatus}
          name={bug.name}
        />
      ) : null}
    </>
  );
};

/**
 * LIKE BUTTON COMPONENT
 * Pure UI component (no useless state)
 */
const LikeButton = ({ liked, likedBy, onLikeChange }) => {

  /**
   * IMPORTANT:
   * Grommet ThumbsRating may not send event.target.value reliably
   * so we extract value safely
   */
  const handleOnChange = ({ value }) => {
    onLikeChange(value);
  };

  /**
   * TEST: Anonymous user should exist in DOM when liked
   */
  useBugTest("should be liked by Buglearner Anonymous", ({ findByTestId }) => {
    expect(findByTestId("liked-by: Buglearner Anonymous")).to.exist;
  });

  /**
   * TEST: should remove user when disliked
   */
  useBugTestOnce(
    "should remove Buglearner Anonymous when disliked",
    ({ findByTestId }) => {

      expect(liked).to.equal("dislike");

      expect(
        findByTestId("liked-by: Buglearner Anonymous")
      ).not.to.exist;
    }
  );

  return (
    <Box direction="row">
      <ThumbsRating
        name="liked"
        data-test="liked"
        data-liked={liked}
        value={liked}
        onChange={handleOnChange}
      />

      <Text margin={{ left: "xsmall" }}>Liked by</Text>

      {likedBy.map((customer, i) => (
        <Text
          key={customer}
          data-test={`liked-by: ${customer}`}
          margin={{ left: "xsmall" }}
          color="text-weak"
        >
          {customer}
          {i !== likedBy.length - 1 ? ", " : null}
        </Text>
      ))}
    </Box>
  );
};

/**
 * LEVEL CONTROLLER COMPONENT
 */
function BugAttributes({ level, onLevelChange }) {

  const onLevelUp = () => {
    onLevelChange(level + 1);
  };

  const onLevelDown = () => {
    onLevelChange(level - 1);
  };

  return (
    <Box>
      <Heading level={3}>choose level</Heading>

      <Box direction="row" gap="small" align="center" margin={{ bottom: "medium" }}>
        <Button
          onClick={onLevelDown}
          disabled={level <= 1}
          icon={<SubtractCircle />}
        />

        <Text color="text-weak" data-test="level">
          Level {level}
        </Text>

        <Button
          primary
          onClick={onLevelUp}
          disabled={level >= 100}
          icon={<AddCircle />}
        />
      </Box>
    </Box>
  );
}

/**
 * PURCHASE SUMMARY COMPONENT
 * Must respect:
 * - heading level 3
 * - correct text rendering
 */
function PurchaseSummary({ purchaseLevel, purchaseLikability, name }) {
  return (
    <>
      <Heading
        data-test="purchaseSummaryHeading"
        level={3}
        margin={{ top: "medium" }}
      >
        summary
      </Heading>

      <Text data-test="summary" color="text-weak">
        You are purchasing a level {purchaseLevel} {name} that you{" "}
        {purchaseLikability ?? "haven't decided if you like or not"}
      </Text>
    </>
  );
}

export default Bug;