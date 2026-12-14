import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import {
  Animated,
  Pressable,
  StyleSheet,
  View,
  type LayoutChangeEvent,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { BannerDto } from "@/api/banners";
import {
  CategoryChips,
  CategoryChipsSkeleton,
} from "@/components/home/category-chips";
import {
  CategorySection,
  CategorySectionSkeleton,
} from "@/components/home/category-section";
import { ComingSoon } from "@/components/home/coming-soon";
import { EventPlanner } from "@/components/home/event-planner";
import { ServicesHub } from "@/components/home/services-hub";
import {
  CommoditySection,
  CommoditySectionSkeleton,
} from "@/components/home/commodity-section";
import {
  AisleSectionSkeleton,
  GroceryAisles,
  GrocerySection,
  MoreToExploreSection,
} from "@/components/home/aisle-section";
import { Header } from "@/components/home/header";
import {
  bannerColour,
  HomeBanners,
  HomeBannersSkeleton,
} from "@/components/home/home-banners";
import { PlanSmarter } from "@/components/home/plan-smarter";
import { HeaderRings } from "@/components/home/header-rings";
import { ProfileButton } from "@/components/home/profile-button";
import { SearchBar } from "@/components/home/search-bar";
import {
  useFloatingBottomInset,
  useHideBarsOnScroll,
} from "@/components/navigation/floating-bottom-area";
import { AppText } from "@/components/ui/app-text";
import {
  headerGradient,
  radii,
  sizes,
  space,
} from "@/constants/tokens";
import type { CategoryChip } from "@/data/types";
import { useHomeFeed } from "@/hooks/use-home-feed";
import { gradient } from "@/lib/gradient";
import { useSelectedAddress } from "@/hooks/use-selected-address";
import { useAppState } from "@/state/app-state";
import { makeStyles } from '@/theme/theme-provider';

const headerBackdrop = gradient(headerGradient);

/** Height of the fill above the title block that shows when iOS overscrolls. */
const OVERSCROLL_FILL = 1000;

export default function HomeScreen() {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const bottomInset = useFloatingBottomInset();
  const hideBarsOnScroll = useHideBarsOnScroll();
  const { walletBalance } = useAppState();
  const { isAuthenticated, selected } = useSelectedAddress();
  // The saved address orders go to; before there is one, the header invites the customer to add it.
  const address = selected
    ? { label: selected.label, line: `${selected.line1}, ${selected.city}` }
    : { label: isAuthenticated ? 'Add address' : 'Set location', line: 'Where should we deliver?' };
  const { status, feed, retry } = useHomeFeed();
  const [query, setQuery] = useState("");
  const [selectedChipId, setSelectedChipId] = useState<string | null>(null);

  const activeChipId = selectedChipId ?? feed?.chips[0]?.id ?? "";
  const activeChip = feed?.chips.find((chip) => chip.id === activeChipId);
  const showAll = () =>
    setSelectedChipId(feed?.chips.find((chip) => chip.view === "all")?.id ?? null);

  // The header pieces' heights, measured so the rings line up across them.
  // The defaults are close enough for the first paint.
  const [pieces, setPieces] = useState({ top: 104, search: 72, chips: 66 });
  const measure =
    (piece: keyof typeof pieces) => (event: LayoutChangeEvent) => {
      const { height } = event.nativeEvent.layout;
      setPieces((current) =>
        current[piece] === height ? current : { ...current, [piece]: height },
      );
    };
  // The rings stop short of the bottom of the chips, so they never meet the page in a line.
  const ringRadius = Math.min(
    sizes.headerRing,
    insets.top + pieces.top + pieces.search + pieces.chips - 2,
  );
  // The status bar strip doesn't scroll, so its slice of the rings moves up with the page instead.
  // (react-native-web has no useAnimatedValue.)
  const [scrollY] = useState(() => new Animated.Value(0));

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <View
        style={[styles.statusBarFill, headerBackdrop, { height: insets.top }]}
      >
        <Animated.View
          pointerEvents="none"
          style={[
            styles.statusBarRings,
            { height: ringRadius },
            { transform: [{ translateY: Animated.multiply(scrollY, -1) }] },
          ]}
        >
          <HeaderRings top={0} outer={ringRadius} />
        </Animated.View>
      </View>
      <Animated.ScrollView
        stickyHeaderIndices={[1]}
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={16}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          {
            useNativeDriver: true,
            listener: hideBarsOnScroll,
          },
        )}
        contentContainerStyle={{ paddingBottom: bottomInset }}
      >
        <View
          onLayout={measure("top")}
          style={[styles.headerTop, headerBackdrop]}
        >
          <HeaderRings top={insets.top} outer={ringRadius} />
          <View style={[styles.overscrollFill, headerBackdrop]}>
            <HeaderRings
              top={insets.top - OVERSCROLL_FILL}
              outer={ringRadius}
            />
          </View>
          <View style={styles.headerTopContent}>
            <Header
              address={address}
              walletBalance={walletBalance}
              onLocationPress={() => router.push("/address")}
              onWalletPress={() => router.push("/wallet")}
              onNotificationsPress={() => router.push("/notifications")}
            />
          </View>
        </View>

        <View
          onLayout={measure("search")}
          style={[styles.searchWrap, headerBackdrop]}
        >
          <HeaderRings top={insets.top + pieces.top} outer={ringRadius} />
          <View style={styles.searchContent}>
            <View style={styles.searchRow}>
              <View style={styles.searchField}>
                <SearchBar
                  hints={feed?.searchHints ?? []}
                  value={query}
                  onChangeText={setQuery}
                  onSubmit={(q) =>
                    router.push({ pathname: "/search", params: { q } })
                  }
                  onVoicePress={() =>
                    router.push({ pathname: "/search", params: { voice: "1" } })
                  }
                />
              </View>
              <ProfileButton
                onPress={() => router.push("/profile")}
                style={styles.profileButton}
              />
            </View>
          </View>
        </View>

        <View
          onLayout={measure("chips")}
          style={[styles.chipsWrap, headerBackdrop]}
        >
          <HeaderRings
            top={insets.top + pieces.top + pieces.search}
            outer={ringRadius}
          />
          {feed ? (
            <CategoryChips
              chips={feed.chips}
              selectedId={activeChipId}
              onSelect={(chip) => setSelectedChipId(chip.id)}
            />
          ) : (
            <CategoryChipsSkeleton />
          )}
        </View>

        <View style={styles.body}>
          {status === "ready" ? (
            <ChipContent chip={activeChip} onShowAll={showAll} />
          ) : null}
          {status === "loading" ? <HomeSkeleton /> : null}
          {status === "error" ? <HomeError onRetry={retry} /> : null}
        </View>
      </Animated.ScrollView>
    </View>
  );
}

/** What the selected header chip shows: the whole home screen, the grocery aisle, or a coming-soon note. */
function ChipContent({
  chip,
  onShowAll,
}: {
  chip: CategoryChip | undefined;
  onShowAll: () => void;
}) {
  switch (chip?.view) {
    case "grocery":
      return <GroceryAisles />;
    case "events":
      return <EventPlanner />;
    case "services":
      return <ServicesHub />;
    case "coming-soon":
      return (
        <ComingSoon
          icon={chip.icon}
          name={chip.label}
          blurb={chip.blurb}
          onBack={onShowAll}
        />
      );
    default:
      return <HomeSections />;
  }
}

/**
 * Banners, the aisles, the commodities ("Popular in Your Area"), the grocery aisle, Plan smarter,
 * then the rest of the catalogue ("More to explore"); items no shop stocks yet show as coming soon.
 * The service grid and the product rails (`feed.services`, `feed.rails`) are hidden, not removed.
 */
function HomeSections() {
  // The category boxes take the colour of the banner in view.
  const [activeBanner, setActiveBanner] = useState<BannerDto>();
  return (
    <>
      <HomeBanners
        onOpen={(b) =>
          router.push({ pathname: "/banner/[id]", params: { id: b.id } })
        }
        onActiveChange={setActiveBanner}
      />
      <CategorySection
        tint={activeBanner ? bannerColour(activeBanner) : undefined}
      />
      <CommoditySection />
      <GrocerySection />
      <PlanSmarter
        onOpenDietPlanner={() => router.push("/plan/ai-diet-planner")}
        onOpenPlan={(focus) =>
          router.push({ pathname: "/plan", params: { focus } })
        }
      />
      <MoreToExploreSection />
    </>
  );
}

function HomeSkeleton() {
  const styles = useStyles();
  return (
    <View
      style={styles.skeleton}
      accessible
      accessibilityLabel="Loading"
      accessibilityState={{ busy: true }}
    >
      <HomeBannersSkeleton />
      <CategorySectionSkeleton />
      <CommoditySectionSkeleton />
      <AisleSectionSkeleton />
    </View>
  );
}

function HomeError({ onRetry }: { onRetry: () => void }) {
  const styles = useStyles();
  return (
    <View style={styles.error}>
      <AppText variant="body" color="textMuted">
        Couldn&apos;t load shops near you.
      </AppText>
      <Pressable
        onPress={onRetry}
        accessibilityRole="button"
        className="active:opacity-70"
        style={styles.retry}
      >
        <AppText variant="button" color="onBrand">
          Try again
        </AppText>
      </Pressable>
    </View>
  );
}

const useStyles = makeStyles((palette) => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.bg,
  },
  statusBarFill: {
    backgroundColor: palette.brand,
    overflow: "hidden",
  },
  statusBarRings: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
  },
  overscrollFill: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: "100%",
    height: OVERSCROLL_FILL,
    backgroundColor: palette.brand,
  },
  // The pieces carry no padding of their own: Yoga offsets absolutely positioned children (the rings) by the
  // parent's padding, which shifted each slice of the circles. The padding sits on an inner content view.
  headerTop: {
    backgroundColor: palette.brand,
  },
  headerTopContent: {
    paddingTop: space.xl,
    paddingHorizontal: space.gutter,
    paddingBottom: space.sm,
  },
  searchWrap: {
    backgroundColor: palette.brand,
  },
  searchContent: {
    paddingHorizontal: space.gutter,
    paddingTop: space.headerGap - space.sm,
    paddingBottom: space.headerGap,
  },
  // Search field and profile button share one row: the field takes what the button leaves, both centred on it.
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
  },
  searchField: {
    flex: 1,
    minWidth: 0,
  },
  profileButton: {
    flexShrink: 0,
  },
  chipsWrap: {
    backgroundColor: palette.brand,
  },
  body: {
    paddingHorizontal: space.gutter,
    paddingTop: space.xl,
    gap: space.section,
  },
  skeleton: {
    gap: space.section,
  },
  error: {
    alignItems: "center",
    gap: space.md,
    paddingVertical: space.section,
  },
  retry: {
    minHeight: sizes.touch,
    paddingHorizontal: space.xl,
    borderRadius: radii.full,
    backgroundColor: palette.brand,
    justifyContent: "center",
  },
}));
