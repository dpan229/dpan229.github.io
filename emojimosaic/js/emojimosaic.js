const canvas_container = document.getElementById("main_canvas_container");

const image_canvas = document.getElementById("image_canvas");
const image_ctx = image_canvas.getContext("2d");

const top_canvas = document.getElementById("top_canvas");
const top_ctx = top_canvas.getContext("2d");

const grid_settings_container = document.getElementById("grid_settings");

const output_container = document.getElementById("output_container");
const output_textbox = document.getElementById("output_text");

const preview_canvas = document.getElementById("compare_preview_canvas");

// size to reduce emoji images and image cells to, in pixels
const COMPARISON_SIZE = 15;

function unpack_ranges(range_list) {
    const out = [];
    for (const a of range_list) {
        if (a.length == 1) {
            out.push(a[0]);
        } else {
            for (let i = a[0]; i <= a[1]; i++) {
                out.push(i);
            }
        }
    }
    return out;
}

function remove_nonrenderable(codepoints) {
    const out = [];
    // compare rendered width of each codepoint to a
    // known renderable emoji
    const temp_canvas = new OffscreenCanvas(10, 10);
    const temp_ctx = temp_canvas.getContext("2d");
    temp_ctx.font = "20px monospace";
    const known_width = temp_ctx.measureText(
        String.fromCodePoint(0x1f60e, 0xfe0f)
    ).width;
    const min_allowed = 0.9 * known_width;
    const max_allowed = 1.1 * known_width;
    for (const codepoint of codepoints) {
        const width = temp_ctx.measureText(
            String.fromCodePoint(codepoint, 0xfe0f)
        ).width;
        if (width >= min_allowed && width <= max_allowed) {
            out.push(codepoint);
        } else {
            console.log(`Codepoint 0x${codepoint.toString(16)} is not a renderable emoji, removing from list`);
        }
    }
    return out;
}

const EMOJI_CATEGORIES = {
    PEOPLE: remove_nonrenderable(unpack_ranges([
        [0x261d], [0x2639], [0x263a], // index, some faces
        [0x270a, 0x270d],             // raised fist - writing hand
        [0x1f440, 0x1f469],           // eyes - woman
        [0x1f46b, 0x1f487],           // man and woman - haircut
        [0x1f4aa],                    // bicep
        [0x1f574, 0x1f576],           // levatating businessman - sunglasses
        [0x1f57a],                    // man dancing
        [0x1f590], [0x1f595, 0x1f596],// some hands
        [0x1f5e3],                    // speaking silhouette head
        [0x1f600, 0x1f647],           // grinning face - bowing
        [0x1f64b, 0x1f64f],           // raising hand - folded hands
        [0x1f6b6],                    // pedestrian
        [0x1f90c],                    // che voi hand
        [0x1f90f, 0x1f937],           // pinch - shrug
        [0x1f970, 0x1f97f],           // face with hearts - flat shoe
        [0x1f9b4, 0x1f9bf],           // bone - mechanical leg
        [0x1f9cc, 0x1f9e0],           // troll - brain
        [0x1f9e2, 0x1f9e6],           // baseball cap - socks
        [0x1fa70, 0x1fa74],           // ballet shoes - sandal
        [0x1fac0, 0x1fac6],           // heart - fingerprint
        [0x1fae0, 0x1fae6],           // melting face - biting lip
        [0x1fae8, 0x1faeb],           // shaking face - cracking face
        [0x1faf0, 0x1fafa]            // hand making heart with fingers - rightward thumb
    ])),
    NATURE: remove_nonrenderable(unpack_ranges([
        [0x2600, 0x2604],             // sun - comet
        [0x2614], [0x2618],           // umbrella with rain, clover
        [0x26c4], [0x26c5], [0x26c8], // snowman, cloudy, thunderstorm
        [0x1f300, 0x1f320],           // cyclone - shooting star
        [0x1f324, 0x1f32c],           // partly cloudy - wind blowing face
        [0x1f400, 0x1f43f],           // rat - chipmunk
        [0x1f54a],                    // dove
        [0x1f577, 0x1f578],           // spider, spider web
        [0x1f648, 0x1f64a],           // monkeys
        [0x1f980, 0x1f9ae],           // crab - guide dog
        [0x1fab0, 0x1fabf],           // fly - goose
        [0x1fac8, 0x1facf]            // hairy creature - donkey
    ])),
    FOOD: remove_nonrenderable(unpack_ranges([
        [0x2615],                     // coffee
        [0x1f32d, 0x1f330],           // hot dog - chestnut
        [0x1f336],                    // chili pepper
        [0x1f33d],                    // corn
        [0x1f345, 0x1f37f],           // tomato - popcorn
        [0x1f950, 0x1f96f],           // croissant - bagel
        [0x1f9c0, 0x1f9cb],           // cheese - bubble tea
        [0x1fad0, 0x1fadd]            // blueberries - pickle
    ])),
    OBJECTS: remove_nonrenderable(unpack_ranges([
        [0x231a, 0x231b],             // watch, hourglass
        [0x23f0, 0x23f3],             // alarm clock - hourglass
        [0x260e],                     // telephone
        [0x265f],                     // chess pawn
        [0x2692, 0x2694],             // hammer and pick - crossed swords
        [0x2696, 0x2697],             // scales, alembic
        [0x2699],                     // gear
        [0x26b0, 0x26b1],             // coffin, urn
        [0x26cf], [0x26d1], [0x26d3], // pickaxe, helmet, chains
        [0x2702], [0x2709], [0x270f], // scissors, envelope, pencil
        [0x2712], [0x2744],           // pen, snowflake
        [0x1f004], [0x1f0cf],         // mahjong dragon, joker card
        [0x1f321],                    // thermometer
        [0x1f380, 0x1f384],           // ribbon - christmas tree
        [0x1f386, 0x1f38a],           // fireworks - confetti ball
        [0x1f38e, 0x1f390],           // japanese dolls - wind chime
        [0x1f392, 0x1f393],           // backpack, graduation cap
        [0x1f396, 0x1f397],           // medal, reminder ribbon
        [0x1f399, 0x1f39b],           // microphone - soundboard
        [0x1f39e, 0x1f3a5],           // film frames - movie camera
        [0x1f3a7, 0x1f3bc],           // headphones - music score
        [0x1f3f7], [0x1f3fa],         // label, amphora
        [0x1f488, 0x1f492],           // barber pole - wedding
        [0x1f4a1], [0x1f4a3],         // light bulb, bomb
        [0x1f4b0], [0x1f4b3, 0x1f4f2],// money bag, credit card - phone with arrow
        [0x1f4f7, 0x1f4fd],           // camera - film projector
        [0x1f4ff],                    // prayer beads
        [0x1f50b, 0x1f517],           // battery - link
        [0x1f525, 0x1f52e],           // fire - crystal ball
        [0x1f531],                    // trident
        [0x1f56f, 0x1f570],           // candle, mantlepiece clock
        [0x1f573], [0x1f579],         // hole, joystick
        [0x1f587], [0x1f58a, 0x1f58d],// paperclips, ballpoint pen - crayon
        [0x1f5a5], [0x1f5a8],         // desktop computer, printer
        [0x1f5b1, 0x1f5b2],           // computer mouse, trackball
        [0x1f5bc],                    // painting
        [0x1f5c2, 0x1f5c4],           // card index dividers - filing cabinet
        [0x1f5d1, 0x1f5d3],           // trash can - calendar
        [0x1f5dc, 0x1f5de],           // vice - newspaper
        [0x1f5e1], [0x1f5f3],         // dagger, ballot box
        [0x1f6aa], [0x1f6ac],         // door, cigarette
        [0x1f6bd], [0x1f6bf, 0x1f6c1],// toilet, shower - bathtub
        [0x1f6cb, 0x1f6cf],           // sofa - bed
        [0x1f6dd, 0x1f6e2],           // slide - oil drum
        [0x1f93f, 0x1f944],           // diving mask - spoon
        [0x1f9e7, 0x1f9ff],           // red envelope - nazar amulet
        [0x1fa78, 0x1fa7c],           // blood - crutch
        [0x1fa80, 0x1fa8a],           // yoyo - trombone
        [0x1fa8e, 0x1faae],           // treasure chest - hair pick
        [0x1fae7]                     // bubbles
    ])),
    TRAVELSPORTS: remove_nonrenderable(unpack_ranges([
        [0x26bd, 0x26be],             // soccer ball, baseball
        [0x26e9, 0x26ea],             // shinto shrine, church
        [0x26f0, 0x26f5],             // mountain - sailboat
        [0x26f7, 0x26fa],             // skier - tent
        [0x26fd], [0x2708],           // fuel pump, airplane
        [0x1f38b, 0x1f38d],           // tanabata tree - pine decoration
        [0x1f3be, 0x1f3e6],           // tennis racket - bank
        [0x1f3e8, 0x1f3f0],           // hotel - castle
        [0x1f3f8, 0x1f3f9],           // badminton, bow and arrow
        [0x1f54b, 0x1f54d],           // kaaba - synagogue
        [0x1f5fa, 0x1f5ff],           // map - stone head
        [0x1f680, 0x1f689],           // rocket - triangular flag
        [0x1f6b2], [0x1f6b4, 0x1f6b5],// bicycle, cyclist, mountain cyclist
        [0x1f6d1, 0x1f6d2],           // stop sign, shopping cart
        [0x1f6d5, 0x1f6d6],           // hindu temple, hut
        [0x1f6e3, 0x1f6e5],           // highway - motorboat
        [0x1f6e9], [0x1f6eb, 0x1f6ec],// small airplane, takeoff, landing
        [0x1f6f0], [0x1f6f3, 0x1f6fc],// satellite, cruise ship - roller skates
        [0x1f938, 0x1f93e],           // cartwheel - handball
        [0x1f945, 0x1f94f]            // goal net - frisbee
    ])),
    SYMBOLS: remove_nonrenderable(unpack_ranges([
        [0xa9], [0xae],               // copyright, registered trademark
        [0x203c], [0x2049], [0x2122], // !!, !?, tm
        [0x2139], [0x2194, 0x2199],   // information, left right arrow - southwest arrow
        [0x21a9, 0x21aa],             // left arrow w/ hook, right arrow w/ hook
        [0x23cf], [0x23e9, 0x23ef],   // eject, fast forward - play/pause
        [0x23f8, 0x23fa],             // pause, record
        [0x24c2], [0x25aa, 0x25ab],   // circled M, small b/w squares
        [0x25b6], [0x25c0],           // right pointing triagle, left pointing triangle
        [0x25fb, 0x25fe],             // white medium square - black med. small square
        [0x2611],                     // check mark
        [0x2622, 0x2623],             // radiation, biohazard
        [0x2626], [0x262a],           // orthodox cross, star and crescent
        [0x262e, 0x262f], [0x2638],   // peace sign, yin yang, wheel of dharma
        [0x2648, 0x2653],             // aries - pisces
        [0x2660], [0x2663],           // spade suit, club suit
        [0x2665, 0x2666],             // heart suit, diamond suit
        [0x2668], [0x267b],           // onsen, recycling
        [0x267e, 0x267f],             // permanent paper, wheelchair
        [0x269b, 0x269c],             // atom, fleur-de-lis
        [0x26a0, 0x26a1],             // warning, high voltage
        [0x26a7], [0x26aa, 0x26ab],   // transgender, white circle, black circle
        [0x26ce], [0x26d4],           // ophiucus, do not enter
        [0x2705], [0x2714], [0x2716], // check mark, check mark, X
        [0x271d], [0x2721], [0x2728], // latin cross, star of david, sparkles
        [0x2733, 0x2734], [0x2747],   // boxed stars
        [0x274c], [0x274e],           // more Xs
        [0x2753, 0x2755], [0x2757],   // ?, ?, !, !
        [0x2763, 0x2764],             // heart exclamation mark, heart
        [0x2795, 0x2797],             // plus sign - division sign
        [0x27a1], [0x27b0], [0x27bf], // right arrow, curly loops
        [0x2934, 0x2935],             // more arrows
        [0x2b05, 0x2b07],             // more arrows
        [0x2b1b, 0x2b1c], [0x2b50],   // more squares, star
        [0x2b55], [0x3030], [0x303d], // circle, wavy line, part alteration mark
        [0x3297], [0x3299],           // circled ideographs
        [0x1f170, 0x1f171],           // squared A, squared B
        [0x1f17e, 0x1f17f],           // squared O, squared P
        [0x1f18e], [0x1f191, 0x1f19a],// squared AB, squared words
        [0x1f201, 0x1f202], [0x1f21a],// squared ideographs
        [0x1f22f], [0x1f232, 0x1f23a],// squared ideographs
        [0x1f250, 0x1f251], [0x1f3a6],// circled ideographs, cinema
        [0x1f3e7], [0x1f493, 0x1f4a0],// atm, beating heart - diamond shape
        [0x1f4a2], [0x1f4a4, 0x1f4a9],// anger, sleeping - poo
        [0x1f4ab, 0x1f4af],           // dizzy - 100 points
        [0x1f4b1, 0x1f4b2],           // currency exchange, dollar sign
        [0x1f4f3, 0x1f4f6],           // vibration mode - reception bars
        [0x1f500, 0x1f50a],           // shuffle - loud volume
        [0x1f518, 0x1f524],           // radio button, latin letter input
        [0x1f52f, 0x1f530],           // star with dot, beginner driver
        [0x1f532, 0x1f53d],           // black square button - down arrow
        [0x1f549], [0x1f54e],         // om, menorah
        [0x1f550, 0x1f567],           // clock face 1:00 - clock face 12:30
        [0x1f5a4],                    // black heart
        [0x1f5e8], [0x1f5ef],         // speech bubble, shouting bubble
        [0x1f6ab], [0x1f6ad, 0x1f6b1],// no entry, no smoking - non-potable water
        [0x1f6b3], [0x1f6b7, 0x1f6bc],// no bicycles, no pedestrians - baby
        [0x1f6be], [0x1f6c2, 0x1f6c5],// water closet, passport - left luggage
        [0x1f6d0], [0x1f7e0, 0x1f7eb],// place of worship, orange circle - brown square
        [0x1f7f0], [0x1f90d, 0x1f90e] // equals sign, white heart, brown heart
    ])),
    SPACE: [
        0x3000
    ]
};

/**
 * Returns the redmean color distance between two rgb colors
 * (`r1`, `g1`, `b1`) and (`r2`, `g2`, `b2`). Output value
 * ranges from 0.0 to 764.833966357
 * @param {Number} r1 
 * @param {Number} g1 
 * @param {Number} b1 
 * @param {Number} r2 
 * @param {Number} g2 
 * @param {Number} b2 
 * @returns 
 */
function redmean_distance(r1, g1, b1, r2, g2, b2) {
    const rmean = (r1 + r2) >> 1;
    const dr = r1 - r2;
    const dg = g1 - g2;
    const db = b1 - b2;
    return Math.sqrt(
        (((512 + rmean) * dr * dr) >> 8) +
        (4 * dg * dg) +
        (((767 - rmean) * db * db) >> 8)
    );
}

const D = redmean_distance(0, 0, 0, 255, 255, 255) / 2;
/**
 * This is an extension of the redmean color distance formula to 
 * include transparency. The distance between every fully opaque color
 * and full transparency is equal to half of the distance between
 * black and white. This metric satisfies the triangle inequality.
 * Inputs are the components of 2 rgba colors 
 * (`r1`, `g1`, `b1`, `a1`) and (`r2`, `g2`, `b2`, `a2`). Output value
 * ranges from 0.0 to 764.833966357
 * @param {Number} r1 
 * @param {Number} g1 
 * @param {Number} b1 
 * @param {Number} a1 
 * @param {Number} r2 
 * @param {Number} g2 
 * @param {Number} b2
 * @param {Number} a2 
 * @returns 
 */
function redmean_distance_alpha(r1, g1, b1, a1, r2, g2, b2, a2) {
    const d = redmean_distance(r1, g1, b1, r2, g2, b2);
    const o1 = a1 / 255;
    const o2 = a2 / 255;
    return Math.sqrt(o1 * o2 * d * d + (Math.abs(o1 - o2) * D)**2);
}

class VPTreeNode {
    constructor(is_leaf) {
        this.is_leaf = is_leaf;
        this.pivot = null;
        this.threshold = null;
        this.close_node = null;
        this.far_node = null;
        this.leaf_datapoints = [];
    }
}

/**
 * Implementation of a vantage-point tree, allowing efficient searches
 * for the nearest `k` elements of a dataset to a query point using
 * any distance metric that satisfies the triangle inequality
 */
class VPTree {
    constructor(datapoints, distance_func) {
        this.distance_func = distance_func;
        this.root = this.construction_helper(datapoints);
    }

    construction_helper(datapoints) {
        if (datapoints.length <= 5) {
            const node = new VPTreeNode(true);
            node.leaf_datapoints = datapoints;
            return node; 
        } else {
            const pivot = datapoints[0];
            // Calculate the distance of each datapoint to the pivot.
            // Set threshold to about median distance, partition datapoints 
            // into 2 sets: those that are closer than the threshold and those 
            // that are farther than the threshold, and recurse on both sets.
            
            // faster implementation option for partitioning: use a heap
            const diffs = [];
            for (let i = 0; i < datapoints.length; i++) {
                const d = this.distance_func(pivot, datapoints[i]);
                diffs.push([datapoints[i], d]);
            }
            diffs.sort((a, b) => a[1] - b[1]);
            const threshold_index = Math.floor((datapoints.length - 1) / 2);
            const threshold = (diffs[threshold_index][1] + diffs[threshold_index + 1][1]) / 2;

            const near_datapoints = [];
            for (let i = 0; i <= threshold_index; i++) {
                near_datapoints.push(diffs[i][0]);
            }
            const far_datapoints = [];
            for (let i = threshold_index + 1; i < diffs.length; i++) {
                far_datapoints.push(diffs[i][0]);
            }

            const node = new VPTreeNode(false);
            node.pivot = pivot;
            node.threshold = threshold;
            node.close_node = this.construction_helper(near_datapoints);
            node.far_node = this.construction_helper(far_datapoints);
            return node;
        }
    }

    /**
     * Returns a list of the `k` nearest neighbors of this tree's dataset 
     * to `query`, as measured by this tree's distance function. The output is
     * a list of at most `k` 2-element lists containing the datapoint as the 
     * first element and the distance from the query as the second element, 
     * in order from closest to farthest.
     * @param {*} query 
     * @param {Number} k 
     * @returns {Array<Array>}
     */
    knn(query, k=1) {
        return this.knn_helper(query, this.root, k);
    }

    knn_helper(query, root, k) {
        if (root.is_leaf) {
            const diffs = [];
            for (const datapoint of root.leaf_datapoints) {
                const d = this.distance_func(datapoint, query);
                diffs.push([datapoint, d]);
            }
            diffs.sort((a, b) => a[1] - b[1]);
            return diffs.slice(0, k);
        } else {
            const d = this.distance_func(root.pivot, query);
            const query_subtree = d < root.threshold ? root.close_node : root.far_node;
            const other_subtree = d < root.threshold ? root.far_node : root.close_node;

            // search the subtree that would contain the query value
            const subtree_result = this.knn_helper(query, query_subtree, k);

            // any datapoint found in the subtree whose distance to the
            // query is less than this value is guaranteed to be closer than
            // any datapoint in the other subtree (by the triangle inequality) 
            const guaranteed_threshold = Math.abs(root.threshold - d);

            // count number of results closer than threshold
            let i = 0;
            while (i < subtree_result.length && subtree_result[i][1] < guaranteed_threshold) {
                i++;
            }
            const remaining = k - i;

            if (remaining == 0) {
                return subtree_result;
            }

            // search the other subtree for at most k - i items
            const other_result = this.knn_helper(query, other_subtree, remaining);

            // merge the two results
            const out = subtree_result.slice(0, i);
            let j = 0;
            while (out.length < k) {
                if (i >= subtree_result.length) {
                    if (j >= other_result.length) {
                        // both lists out of items
                        break;
                    } else {
                        // subtree_result out of items
                        out.push(other_result[j]);
                        j++;
                    }
                } else {
                    if (j >= other_result.length) {
                        // other_result out of items
                        out.push(subtree_result[i]);
                        i++;
                    } else {
                        // both lists have items
                        if (subtree_result[i][1] < other_result[j][1]) {
                            out.push(subtree_result[i]);
                            i++;
                        } else {
                            out.push(other_result[j]);
                            j++;
                        }
                    }
                }
            }
            return out;
        }
    }
}

class EmojiMosaicApp {
    constructor(image_ctx, top_ctx, preview_canvas, compare_size, box_width, 
                box_height, font_size, center_grid=true, background_color="#ffffff", 
                horizontal_offset=0, vertical_offset=0) {
        this.image_ctx = image_ctx;
        this.top_ctx = top_ctx;
        this.width = image_ctx.canvas.width;
        this.height = image_ctx.canvas.height;
        this.compare_size = compare_size;
        this.compare_area = compare_size * compare_size;

        this.preview_canvas = preview_canvas;
        preview_canvas.width = compare_size * 3;
        preview_canvas.height = compare_size * 3;
        this.preview_ctx = preview_canvas.getContext("2d");
        this.preview_ctx.imageSmoothingEnabled = false;

        this.compare_func = this.compare_no_transparency;

        // app has 3 states:
        // state 0 = initial state, waiting to start generating
        // state 1 = activiely generating
        // state 2 = finished generating
        this.state = 0;
        this.emoji_list = [];

        this.emoji_data = new Map();
        this.box_data = new Map();

        // emoji rendering parameters
        this.font_size = font_size;
        this.horizontal_offset = horizontal_offset;
        this.vertical_offset = vertical_offset;
        this.emoji_data_transparency = false;
        this.background_color = background_color;

        // strength of preference for emojis with ~50% density
        // used in transparent mode only
        this.density_preference_strength = 100000;

        this.emoji_canvas = new OffscreenCanvas(box_width, box_height);
        this.emoji_ctx = this.emoji_canvas.getContext("2d", {
            willReadFrequently: true
        });
        this.small_emoji_canvas = new OffscreenCanvas(compare_size, compare_size);
        this.small_emoji_ctx = this.small_emoji_canvas.getContext("2d", {
            willReadFrequently: true
        });
        this.small_box_canvas = new OffscreenCanvas(compare_size, compare_size);
        this.small_box_ctx = this.small_box_canvas.getContext("2d", {
            willReadFrequently: true
        });

        this.center_grid = center_grid;
        this.set_box_dimensions(box_width, box_height);

        // display parameters
        this.emoji_opacity = 0.7;
        this.highlight_x = -2;
        this.highlight_y = -2;

        // variables to keep state during mosaic generation
        // and store results
        this.vp_tree = null;
        this.use_vp_tree = true;
        this.best_emojis = null;
        this.best_scores = null;
        this.running_x = 0;
        this.running_y = 0;
        this.running_emoji_index = 0;
    }

    /**
     * Returns pixel data for scaled down emoji with current size 
     * and positioning settings. Memoized for repeated calls with
     * same settings.
     * @param {Number} charcode Integer character code 
     * @returns {Uint8ClampedArray}
     */
    get_emoji_data(charcode) {
        if (this.emoji_data.has(charcode)) {
            return this.emoji_data.get(charcode);
        } else {
            // draw emoji on emoji canvas using size and positioning settings
            if (this.emoji_data_transparency) {
                this.emoji_ctx.reset();
                this.small_emoji_ctx.reset();
            } else {
                this.emoji_ctx.fillStyle = this.background_color;
                this.emoji_ctx.fillRect(0, 0, this.box_width, this.box_height);
            }
            this.emoji_ctx.font = `${this.font_size}px monospace`;
            this.emoji_ctx.textBaseline = "middle";
            this.emoji_ctx.textAlign = "center";
            this.emoji_ctx.fillStyle = "#000000";
            this.emoji_ctx.fillText(
                String.fromCodePoint(charcode, 0xfe0f),
                0.5 * this.box_width + this.horizontal_offset,
                0.5 * this.box_height + this.vertical_offset
            );
            // downscale rendered emoji onto small canvas
            this.small_emoji_ctx.drawImage(
                this.emoji_canvas, 0, 0, this.compare_size, this.compare_size
            );
            const data = this.small_emoji_ctx.getImageData(
                0, 0, this.compare_size, this.compare_size
            ).data;

            // for (let i = 0; i < this.compare_area; i++) {
            //     const a = Math.floor((data[4*i] + data[4*i+1] + data[4*i+2]) / 3);
            //     data[4*i] = a;
            //     data[4*i+1] = a;
            //     data[4*i+2] = a;
            // }

            this.emoji_data.set(charcode, data);
            return data;
        }
    }

    /**
     * Returns pixel data for scaled down image slice in row
     * `y`, column `x`. Memoized for repeated calls with same
     * settings.
     * @param {Number} x Column number
     * @param {Number} y Row number
     * @returns {Uint8ClampedArray}
     */
    get_box_data(x, y) {
        const id = y * this.columns + x;
        if (this.box_data.has(id)) {
            return this.box_data.get(id);
        } else {
            // downscale section of image onto small canvas
            this.small_box_ctx.drawImage(
                this.image_ctx.canvas,
                this.x0 + x * this.box_width, this.y0 + y * this.box_height,
                this.box_width, this.box_height,
                0, 0,
                this.compare_size, this.compare_size
            );
            const data = this.small_box_ctx.getImageData(
                0, 0, this.compare_size, this.compare_size
            ).data;
            this.box_data.set(id, data);
            return data;
        }
    }

    /**
     * Update comparison image preview using current settings
     */
    update_emoji_preview() {
        const emoji_data = this.get_emoji_data(0x1f60e);
        const emoji_image_data = new ImageData(
            emoji_data, this.compare_size, this.compare_size
        );
        this.small_emoji_ctx.putImageData(emoji_image_data, 0, 0);
        this.preview_ctx.clearRect(0, 0, 3 * this.compare_size, 3 * this.compare_size);
        this.preview_ctx.drawImage(this.small_emoji_canvas, 0, 0, 3*this.compare_size, 3*this.compare_size);
    }

    get_vp_tree() {
        if (this.vp_tree === null) {
            console.log("Constructing vp tree");
            this.top_ctx.fillStyle = "black";
            this.top_ctx.fillRect(0, 0, this.width, this.height);
            this.vp_tree = new VPTree(this.emoji_list, (a, b) => {
                // a and b can be either integers (emoji codepoints)
                // or image data
                const image_data_1 = typeof a === 'number' ? this.get_emoji_data(a) : a;
                const image_data_2 = typeof b === 'number' ? this.get_emoji_data(b) : b;
                return this.compare_func(image_data_1, image_data_2);
            });
        }
        return this.vp_tree;
    }

    /**
     * Sets main image
     * @param {CanvasImageSource} image
     */
    set_image(image) {
        this.width = image.width;
        this.height = image.height;
        this.rows = Math.floor(this.height / this.box_height);
        this.columns = Math.floor(this.width / this.box_width);
        this.image_ctx.canvas.width = this.width;
        this.image_ctx.canvas.height = this.height;
        this.top_ctx.canvas.width = this.width;
        this.top_ctx.canvas.height = this.height;
        this.update_grid_origin();

        // remove transparency by drawing image on top of white background
        this.image_ctx.fillStyle = "white";
        this.image_ctx.fillRect(0, 0, this.width, this.height);
        this.image_ctx.drawImage(image, 0, 0);
        this.box_data.clear();
        this.draw();
    }

    /**
     * Sets image slice dimensions
     * @param {Number} box_width Slice width in pixels 
     * @param {Number} box_height Slice height in pixels
     */
    set_box_dimensions(box_width, box_height) {
        this.box_width = box_width;
        this.box_height = box_height;
        
        this.emoji_ctx.canvas.width = box_width;
        this.emoji_ctx.canvas.height = box_height;
        this.rows = Math.floor(this.height / this.box_height);
        this.columns = Math.floor(this.width / this.box_width);
        this.update_grid_origin();
        this.box_data.clear();
        this.emoji_data.clear();
        this.vp_tree = null;
        this.update_emoji_preview();
        this.draw();
    }

    /**
     * Sets whether to center the grid on the image or have it
     * anchored to the top left corner
     * @param {Boolean} center_grid 
     */
    set_grid_centering(center_grid) {
        this.center_grid = center_grid;
        this.update_grid_origin();
        this.box_data.clear();
        this.draw();
    }

    update_grid_origin() {
        if (this.center_grid) {
            this.x0 = (this.width % this.box_width) / 2;
            this.y0 = (this.height % this.box_height) / 2;
        } else {
            this.x0 = 0;
            this.y0 = 0;
        }
    }

    /**
     * Sets emoji font size
     * @param {Number} font_size Font size in pixels 
     */
    set_font_size(font_size) {
        this.font_size = font_size;
        this.emoji_data.clear();
        this.vp_tree = null;
        this.update_emoji_preview();
        this.draw();
    }

    /**
     * Sets emoji horizontal offset
     * @param {Number} horizontal_offset Horizontal offset in pixels 
     */
    set_horizontal_offset(horizontal_offset) {
        this.horizontal_offset = horizontal_offset;
        this.emoji_data.clear();
        this.vp_tree = null;
        this.update_emoji_preview();
        this.draw();
    }

    /**
     * Sets emoji vertical offset
     * @param {Number} vertical_offset Vertical offset in pixels
     */
    set_vertical_offset(vertical_offset) {
        this.vertical_offset = vertical_offset;
        this.emoji_data.clear();
        this.vp_tree = null;
        this.update_emoji_preview();
        this.draw();
    }

    /**
     * Sets emoji background color
     * @param {String} background_color A color string like "white" or "#FFFFFF"
     */
    set_background_color(background_color) {
        this.background_color = background_color;
        this.emoji_data.clear();
        this.vp_tree = null;
        this.update_emoji_preview();
        this.draw();
    }

    /**
     * Sets emoji display opacity
     * @param {Number} opacity Opacity between 0.0 and 1.0
     */
    set_emoji_opacity(opacity) {
        this.emoji_opacity = opacity;
        this.draw();
    }

    set_highlight(x, y) {
        this.highlight_x = x;
        this.highlight_y = y;
        this.draw();
    }

    disable_highlight() {
        this.set_highlight(-2, -2);
    }

    reset() {
        this.best_emojis = null;
        this.best_scores = null;
        this.state = 0;
        this.running_x = 0;
        this.running_y = 0;
        this.highlight_x = -2;
        this.highlight_y = -2;
        this.draw();
    }

    draw() {
        const ctx = this.top_ctx;
        ctx.reset();

        // draw grid
        if (this.state < 2) {
            ctx.lineWidth = 1;
            ctx.strokeStyle = "black";
            ctx.beginPath();
            for (let i = 0; i <= this.columns; i++) {
                ctx.moveTo(this.x0 + i * this.box_width - 1, 0);
                ctx.lineTo(this.x0 + i * this.box_width - 1, this.height);
                ctx.moveTo(this.x0 + i * this.box_width, 0);
                ctx.lineTo(this.x0 + i * this.box_width, this.height);
            }
            for (let i = 0; i <= this.rows; i++) {
                ctx.moveTo(0, this.y0 + i * this.box_height - 1);
                ctx.lineTo(this.width, this.y0 + i * this.box_height - 1);
                ctx.moveTo(0, this.y0 + i * this.box_height);
                ctx.lineTo(this.width, this.y0 + i * this.box_height);
            }
            ctx.stroke();
        }

        ctx.globalAlpha = this.emoji_opacity;
        // draw background if in finished state
        if (this.state == 2) {
            ctx.fillStyle = this.background_color;
            ctx.fillRect(0, 0, this.width, this.height);
        }

        // draw emojis
        ctx.font = `${this.font_size}px monospace`;
        ctx.textBaseline = "middle";
        ctx.textAlign = "center";
        if (this.state == 0) {
            // fill with sunglasses emoji
            for (let y = 0; y < this.rows; y++) {
                for (let x = 0; x < this.columns; x++) {
                    ctx.fillText(
                        //String.fromCodePoint(this.emoji_list[(y * this.columns + x) % this.emoji_list.length], 0xfe0f),
                        String.fromCodePoint(0x1f60e),
                        this.x0 + (x + 0.5) * this.box_width + this.horizontal_offset,
                        this.y0 + (y + 0.5) * this.box_height + this.vertical_offset
                    );
                }
            }
        } else {
            // best emojis
            for (let y = 0; y < this.rows; y++) {
                for (let x = 0; x < this.columns; x++) {
                    ctx.fillText(
                        String.fromCodePoint(this.best_emojis[y][x][0], 0xfe0f),
                        this.x0 + (x + 0.5) * this.box_width + this.horizontal_offset,
                        this.y0 + (y + 0.5) * this.box_height + this.vertical_offset
                    );
                }
            }
        }

        // draw single box highlight
        ctx.globalAlpha = 1;
        ctx.strokeStyle = "#9999FF";
        ctx.lineWidth = 2;
        ctx.strokeRect(
            this.x0 + this.highlight_x * this.box_width,
            this.y0 + this.highlight_y * this.box_height,
            this.box_width, this.box_height
        );
    }

    start_mosaic() {
        this.state = 1;
        // initialize best emoji array to a
        // rows x columns x 10 array filled
        // with 0x20 (char code for space)
        this.best_emojis = Array.from(
            {length: this.rows}, 
            () => Array.from(
                {length: this.columns},
                () => Array(10).fill(0x20)
            )
        );
        // initialize best scores array to a
        // rows x columns x 10 array filled
        // with Infinity
        this.best_scores = Array.from(
            {length: this.rows}, 
            () => Array.from(
                {length: this.columns},
                () => Array(10).fill(Infinity)
            )
        );
    }

    compare_no_transparency(image_data_1, image_data_2) {
        let total = 0;
        for (let py = 0; py < this.compare_size; py++) {
            for (let px = 0; px < this.compare_size; px++) {
                const i = 4 * (py * this.compare_size + px);
                // color of pixel from image 1
                const r1 = image_data_1[i];
                const g1 = image_data_1[i + 1];
                const b1 = image_data_1[i + 2];
                // color of pixel from image 2
                const r2 = image_data_2[i];
                const g2 = image_data_2[i + 1];
                const b2 = image_data_2[i + 2];

                // redmean color distance
                const distance = redmean_distance(
                    r1, g1, b1, r2, g2, b2
                );
                total += distance;
            }
        }
        return total;
    }

    compare_with_transparency(image_data_1, image_data_2) {
        let total = 0;
        let blank_pixels = 0;
        for (let py = 0; py < this.compare_size; py++) {
            for (let px = 0; px < this.compare_size; px++) {
                const i = 4 * (py * this.compare_size + px);
                // color of pixel from image 1
                const r1 = image_data_1[i];
                const g1 = image_data_1[i + 1];
                const b1 = image_data_1[i + 2];
                const a1 = image_data_1[i + 3];
                // color of pixel from image 2
                const r2 = image_data_2[i];
                const g2 = image_data_2[i + 1];
                const b2 = image_data_2[i + 2];
                const a2 = image_data_2[i + 3];

                const mult_opacity = a1 * a2 / 65025;
                blank_pixels += 1 - mult_opacity;
                if (mult_opacity > 0) {
                    // redmean color distance
                    const distance = redmean_distance(
                        r1, g1, b1, r2, g2, b2
                    );
                    total += distance * mult_opacity;
                }
            }
        }
        if (blank_pixels >= this.compare_area) {
            return Infinity;
        } else {
            return (total * this.compare_area / (this.compare_area - blank_pixels)) + 
                   this.density_preference_strength * (blank_pixels / this.compare_area - 0.5)**2;
        }
    }

    step() {
        if (this.state == 1) {
            if (this.use_vp_tree) {
                // use the vp tree to find 10 best emojis.
                // this should be used if the distance metric satisfies the traingle inequality
                // since it's much more efficient than checking each individually
                const vp_tree = this.get_vp_tree();
                const box_data = this.get_box_data(this.running_x, this.running_y);
                const best_matches = vp_tree.knn(box_data, 10);
                for (let i = 0; i < 10; i++) {
                    this.best_emojis[this.running_y][this.running_x][i] = best_matches[i][0];
                    this.best_scores[this.running_y][this.running_x][i] = best_matches[i][1];
                }

                // go to next spot
                this.running_x++;
                if (this.running_x >= this.columns) {
                    this.running_x = 0;
                    this.running_y++;
                    if (this.running_y >= this.rows) {
                        this.running_y = 0;
                        this.state = 2;
                    }
                }
            } else {
                // don't use vp tree, compare each emoji individually.
                // this is a fallback for if distance metric does not satisfy the triangle
                // inequality, since a vp tree doesn't work in that case
                for (let steps = 0; steps < this.emoji_list.length; steps++) {
                    const current_best_scores = this.best_scores[this.running_y][this.running_x];
                    const box_data = this.get_box_data(this.running_x, this.running_y);
                    const emoji_data = this.get_emoji_data(this.emoji_list[this.running_emoji_index]);
                    const score = this.compare_func(box_data, emoji_data);
                    if (score < current_best_scores[9]) {
                        const current_best_emojis = this.best_emojis[this.running_y][this.running_x];
                        const current_emoji = this.emoji_list[this.running_emoji_index];
                        // replace lowest
                        current_best_scores[9] = score;
                        current_best_emojis[9] = current_emoji;
                        let i = 9;
                        while (i > 0 && score < current_best_scores[i - 1]) {
                            // swap upwards
                            [current_best_scores[i - 1], current_best_scores[i]] = [current_best_scores[i], current_best_scores[i - 1]];
                            [current_best_emojis[i - 1], current_best_emojis[i]] = [current_best_emojis[i], current_best_emojis[i - 1]];
                            i--;
                        }
                    }

                    this.running_emoji_index++;
                    if (this.running_emoji_index >= this.emoji_list.length) {
                        this.running_emoji_index = 0;
                        this.running_x++;
                        if (this.running_x >= this.columns) {
                            this.running_x = 0;
                            this.running_y++;
                            if (this.running_y >= this.rows) {
                                this.running_y = 0;
                                this.state = 2;
                            }
                        }
                    }
                }
            }
        }
    }
}

const app = new EmojiMosaicApp(image_ctx, top_ctx, preview_canvas, COMPARISON_SIZE, 25, 25, 20);

const pixel_count_target = 250000;

function resize_and_apply_image(image) {
    const orig_pixels = image.width * image.height;
    const scaling_factor = Math.sqrt(pixel_count_target / orig_pixels);
    const new_width = Math.floor(image.width * scaling_factor);
    const new_height = Math.floor(image.height * scaling_factor);

    canvas_container.style.width = `${new_width}px`;
    canvas_container.style.height = `${new_height}px`;

    const temp_canvas = new OffscreenCanvas(new_width, new_height);
    const temp_ctx = temp_canvas.getContext("2d");
    temp_ctx.drawImage(image, 0, 0, new_width, new_height);
    app.set_image(temp_canvas);
}

/**
 * Loads an image for a file and puts it into the mosaic app
 * @param {string} path Path to file 
 */
function set_image_from_path(path) {
    const image = new Image();
    image.src = path;
    image.onload = () => resize_and_apply_image(image);
}

set_image_from_path("../imagesorter/images/zooper_dooper.jpg");
app.draw();

// set up image input
const image_input = document.getElementById("image_input");
image_input.addEventListener("change", function (e) {
    const file = e.target.files[0];
    if (!file) {
        return;
    }
    if (!file.type.startsWith("image/")) {
        return;
    }
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = function (r) {
        const image = new Image();
        image.src = r.target.result;
        image.onload = () => resize_and_apply_image(image);
    } 
});

// set up grid settings
const box_size_text = document.getElementById("box_size_text");
document.getElementById("box_size").addEventListener("input", function (e) {
    const v = parseInt(e.target.value);
    box_size_text.textContent = v;
    app.set_box_dimensions(v, v);
});
const font_size_text = document.getElementById("font_size_text");
document.getElementById("font_size").addEventListener("input", function (e) {
    const v = parseInt(e.target.value);
    font_size_text.textContent = v;
    app.set_font_size(v);
});
const horizontal_offset_text = document.getElementById("horizontal_offset_text");
document.getElementById("horizontal_offset").addEventListener("input", function (e) {
    const v = parseInt(e.target.value);
    horizontal_offset_text.textContent = v;
    app.set_horizontal_offset(v);
});
const vertical_offset_text = document.getElementById("vertical_offset_text");
document.getElementById("vertical_offset").addEventListener("input", function (e) {
    const v = parseInt(e.target.value);
    vertical_offset_text.textContent = v;
    app.set_vertical_offset(v);
});
const emoji_opacity_text = document.getElementById("emoji_opacity_text");
document.getElementById("emoji_opacity").addEventListener("input", function (e) {
    const v = parseInt(e.target.value);
    emoji_opacity_text.textContent = v;
    app.set_emoji_opacity(v / 100);
});
document.getElementById("center_grid").addEventListener("change", function (e) {
    app.set_grid_centering(e.target.checked);
});

// set up compare function selection
const background_color_container = document.getElementById("background_color_container");
const background_color_pick = document.getElementById("background_color_pick");
const density_preference_container = document.getElementById("density_preference_container");
const density_preference_checkbox = document.getElementById("density_preference");
for (const radio of document.querySelectorAll('input[name="transparency"]')) {
    radio.addEventListener("change", function (e) {
        switch (e.target.value) {
            case "use_background":
                background_color_container.style.display = "";
                density_preference_container.style.display = "none";
                app.emoji_data_transparency = false;
                app.use_vp_tree = true;
                app.set_background_color(background_color_pick.value);
                app.compare_func = app.compare_no_transparency;
                break;
            case "average_transparent":
                background_color_container.style.display = "none";
                density_preference_container.style.display = "";
                app.emoji_data_transparency = true;
                app.use_vp_tree = false;
                app.set_background_color("#FFFFFF");
                app.compare_func = app.compare_with_transparency;
                break;
            default:
                break;
        }
    });
}
// set up background color selection
background_color_pick.addEventListener("input", e => {
    const hex_color = e.target.value;
    app.set_background_color(hex_color);
});
// set up density preference checkbox
density_preference_checkbox.addEventListener("change", e => {
    app.density_preference_strength = e.target.checked ? 100000 : 0;
});

// set up category checkboxes
const category_checkboxes = document.getElementsByClassName("category_checkbox");
const palette_count_text = document.getElementById("palette_count");
function set_categories() {
    app.emoji_list.length = 0;
    for (const checkbox of category_checkboxes) {
        if (checkbox.checked) {
            const category = checkbox.getAttribute("data-category");
            app.emoji_list = app.emoji_list.concat(EMOJI_CATEGORIES[category]);
        }
    }
    app.vp_tree = null;
    palette_count_text.textContent = `Total emojis: ${app.emoji_list.length}`;
}
for (const checkbox of category_checkboxes) {
    checkbox.addEventListener("change", set_categories);
}
set_categories();

let highlight_active = false;

// set up go button
document.getElementById("go_button").addEventListener("click", function (e) {
    if (app.state == 0) {
        if (app.emoji_list.length > 0) {
            // go
            app.start_mosaic();
            grid_settings_container.style.display = "none";
            go_button.textContent = "Stop";
            animate();
        }
    } else {
        // stop / reset
        app.reset();
        table_container.innerHTML = "";
        grid_settings_container.style.display = "block";
        click_info_container.style.display = "none";
        output_container.style.display = "none";
        output_textbox.innerText = "";
        go_button.textContent = "Go";
        highlight_active = false;
    }
});

const click_info_container = document.getElementById("click_info");
const click_info_transfer_canvas = new OffscreenCanvas(COMPARISON_SIZE, COMPARISON_SIZE);
const click_info_transfer_ctx = click_info_transfer_canvas.getContext("2d");
const click_info_canvas = document.getElementById("click_info_canvas");
const click_info_ctx = click_info_canvas.getContext("2d");
click_info_ctx.imageSmoothingEnabled = false;
const table_container = document.getElementById("table_container");
function select_box(row, column) {
    click_info_container.style.display = "block";
    highlight_active = true;

    app.set_highlight(column, row);
    
    // show image box
    const box_data = app.get_box_data(column, row);
    const box_image_data = new ImageData(box_data, COMPARISON_SIZE, COMPARISON_SIZE);
    click_info_transfer_ctx.putImageData(box_image_data, 0, 0);
    click_info_ctx.drawImage(click_info_transfer_canvas, 0, 0, 3*COMPARISON_SIZE, 3*COMPARISON_SIZE);

    // get top emojis and scores
    const emojis = app.best_emojis[row][column];
    const scores = app.best_scores[row][column];

    // make table
    table_container.innerHTML = "";

    const table = document.createElement("table");
    
    const emoji_row = document.createElement("tr");
    table.appendChild(emoji_row);
    const emoji_row_header = document.createElement("th");
    emoji_row_header.setAttribute("scope", "row");
    emoji_row_header.innerHTML = "Emoji";
    emoji_row.appendChild(emoji_row_header);
    for (const charcode of emojis) {
        const cell = document.createElement("td");
        cell.classList.add("emoji_table_cell");
        cell.innerHTML = String.fromCodePoint(charcode, 0xfe0f);
        emoji_row.appendChild(cell);
    }

    const canvas_row = document.createElement("tr");
    table.appendChild(canvas_row);
    const canvas_row_header = document.createElement("th");
    canvas_row_header.setAttribute("scope", "row");
    canvas_row_header.innerHTML = "Comparison<br>image";
    canvas_row.appendChild(canvas_row_header);
    for (const charcode of emojis) {
        const emoji_compare_canvas = document.createElement("canvas");
        emoji_compare_canvas.classList.add("emoji_table_canvas");
        emoji_compare_canvas.width = 3*COMPARISON_SIZE;
        emoji_compare_canvas.height = 3*COMPARISON_SIZE;
        const emoji_compare_ctx = emoji_compare_canvas.getContext("2d");
        emoji_compare_ctx.imageSmoothingEnabled = false;
        const emoji_data = app.get_emoji_data(charcode);
        const emoji_image_data = new ImageData(emoji_data, COMPARISON_SIZE, COMPARISON_SIZE);
        click_info_transfer_ctx.putImageData(emoji_image_data, 0, 0);
        emoji_compare_ctx.drawImage(click_info_transfer_canvas, 0, 0, 3*COMPARISON_SIZE, 3*COMPARISON_SIZE);
        const cell = document.createElement("td");
        cell.appendChild(emoji_compare_canvas);
        canvas_row.appendChild(cell);
    }

    const score_row = document.createElement("tr");
    table.appendChild(score_row);
    const score_row_header = document.createElement("th");
    score_row_header.setAttribute("scope", "row");
    score_row_header.innerHTML = "Cost";
    score_row.appendChild(score_row_header);
    for (const score of scores) {
        const cell = document.createElement("td");
        cell.classList.add("score_table_cell");
        cell.innerHTML = score.toFixed(1);
        score_row.appendChild(cell);
    }
    table_container.appendChild(table);
}
top_canvas.addEventListener("pointerdown", function (e) {
    // do nothing if generation hasn't started
    if (app.state == 0) {
        return;
    }

    // get row and column of clicked cell
    const canvas_bounds = top_canvas.getBoundingClientRect();
    const x = Math.round(e.clientX - canvas_bounds.left);
    const y = Math.round(e.clientY - canvas_bounds.top);
    const row = Math.floor((y - app.y0) / app.box_height);
    const column = Math.floor((x - app.x0) / app.box_width);
    // stop if clicked box is not valid
    if (row < 0 || column < 0 || row >= app.rows || column >= app.columns ||
       (app.state == 1 && (row > app.running_y || (row == app.running_y && column >= app.running_x)))
    ) {
        return;
    }

    if (row == app.highlight_y && column == app.highlight_x) {
        // clicked cell is already highlighted, unhighlight it
        app.disable_highlight();
        click_info_container.style.display = "none";
        highlight_active = false;
    } else {
        select_box(row, column);
    }
});

// set up keyboard navigation between grid cells
document.addEventListener("keydown", function (e) {
    if (app.state == 2 && highlight_active) {
        let x = app.highlight_x;
        let y = app.highlight_y;

        switch (e.key) {
            case "w":
            case "ArrowUp":
                e.preventDefault();
                y = Math.max(0, y - 1);
                break;
            case "a":
            case "ArrowLeft":
                e.preventDefault();
                x = Math.max(0, x - 1);
                break;
            case "s":
            case "ArrowDown":
                e.preventDefault();
                y = Math.min(app.rows - 1, y + 1);
                break;
            case "d":
            case "ArrowRight":
                e.preventDefault();
                x = Math.min(app.columns - 1, x + 1);
                break;
            default:
                return;
        }

        select_box(y, x);
    }
});

// animation loop
// only runs while mosaic is generating
function animate() {
    app.step();
    app.draw();
    if (app.state == 1) {
        requestAnimationFrame(animate);
    } else if (app.state == 2) {
        // mosaic finished
        const emoji_text = app.best_emojis.map(
            row => row.map(
                charcodes => String.fromCodePoint(charcodes[0], 0xfe0f)
            ).join("")
        ).join("\n");
        output_textbox.style.backgroundColor = app.background_color;
        output_textbox.innerText = emoji_text;
        output_container.style.display = "block";
        console.log(emoji_text);
        go_button.textContent = "Reset";
    }
}