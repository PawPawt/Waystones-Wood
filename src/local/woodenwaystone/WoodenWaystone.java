package local.woodenwaystone;

import net.fabricmc.api.ModInitializer;
import net.blay09.mods.balm.api.Balm;
import net.blay09.mods.balm.api.item.BalmItems;
import net.minecraft.class_1792;
import net.minecraft.class_2960;

/** A separate crafting component. All original waystone and warp-stone IDs remain unchanged. */
public final class WoodenWaystone implements ModInitializer {
    @Override public void onInitialize() {
        final BalmItems items = Balm.getItems();
        items.registerItem(() -> new class_1792(items.itemProperties()),
                           new class_2960("waystones", "wooden_warp_stone"));
    }
}
