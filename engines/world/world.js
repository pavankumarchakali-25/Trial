/**
 * engines/world/world.js
 *
 * Milestone 3 — World Engine (minimal scaffold).
 * Milestone 5 — expanded: location lookup, global facts, and
 * multi-character/multi-location presence.
 *
 * Per the frozen architecture, World Engine owns SHARED, objective
 * simulation state: locations, presence, and global/ambient facts —
 * never a character's personality (that's Character Engine) or
 * conversation history (that's Memory Engine).
 *
 * IMPORTANT — SCOPE: still not consumed by Prompt Engine or the
 * Orchestrator in this milestone. The Milestone 5 acceptance
 * criteria this milestone is proving are Relationship Engine,
 * multi-participant Conversation Engine, and Prompt Engine's
 * presence-awareness — all of which are driven by Conversation
 * Engine's participant list, not by this World Engine's location
 * data. World Engine's location/presence/facts model is proven here
 * (multiple locations, multiple characters present, global facts) as
 * the frozen roadmap's Phase 10 calls for, but wiring location-aware
 * content into prompts is deferred until a future milestone actually
 * needs it — same "don't add unused complexity" principle as before.
 *
 * Deliberately still has no persistence dependency — a handful of
 * locations and presence entries are fully reconstructible on every
 * load via the seed calls at the bottom of this file. Revisit if a
 * future milestone needs this to survive a reload independent of
 * re-running the seed.
 */
(function (global) {
  'use strict';

  var Likhi = global.Likhi = global.Likhi || {};

  var worlds = {};

  function ensureWorld(worldId) {
    if (!worlds[worldId]) {
      worlds[worldId] = { id: worldId, locations: {}, presence: {}, facts: {} };
    }
    return worlds[worldId];
  }

  var WorldEngine = {
    /**
     * Creates a world if it doesn't already exist (idempotent).
     * @param {string} worldId
     * @returns {object}
     */
    createWorld: function (worldId) {
      return ensureWorld(worldId);
    },

    /**
     * @param {string} worldId
     * @returns {?object} the world, or null if it doesn't exist
     */
    getWorld: function (worldId) {
      return worlds[worldId] || null;
    },

    /**
     * Adds (or overwrites) a location definition within a world.
     * @param {string} worldId
     * @param {string} locationId
     * @param {object} [definition]
     * @returns {object} the stored location record
     */
    addLocation: function (worldId, locationId, definition) {
      var world = ensureWorld(worldId);
      var record = { id: locationId };
      if (definition) {
        for (var k in definition) { record[k] = definition[k]; }
      }
      world.locations[locationId] = record;
      return record;
    },

    /**
     * @param {string} worldId
     * @param {string} locationId
     * @returns {?object} the location record, or null if it doesn't exist
     */
    getLocation: function (worldId, locationId) {
      var world = worlds[worldId];
      if (!world) return null;
      return world.locations[locationId] || null;
    },

    /**
     * @param {string} worldId
     * @returns {string[]} location ids in this world
     */
    listLocations: function (worldId) {
      var world = worlds[worldId];
      return world ? Object.keys(world.locations) : [];
    },

    /**
     * Sets which location a character is currently present in.
     * @param {string} worldId
     * @param {string} characterId
     * @param {string} locationId
     */
    setPresence: function (worldId, characterId, locationId) {
      var world = ensureWorld(worldId);
      world.presence[characterId] = locationId;
      return world.presence;
    },

    /**
     * @param {string} worldId
     * @param {string} characterId
     * @returns {?string} the locationId the character is present in, or null
     */
    getPresence: function (worldId, characterId) {
      var world = worlds[worldId];
      return world ? (world.presence[characterId] || null) : null;
    },

    /**
     * @param {string} worldId
     * @param {string} locationId
     * @returns {string[]} character ids currently present at this location
     */
    listPresentAt: function (worldId, locationId) {
      var world = worlds[worldId];
      if (!world) return [];
      var result = [];
      for (var characterId in world.presence) {
        if (world.presence[characterId] === locationId) {
          result.push(characterId);
        }
      }
      return result;
    },

    /**
     * Sets a global/ambient fact for a world (e.g. time of day,
     * weather, an ongoing event). Facts are plain key/value — this
     * engine doesn't interpret their meaning, only stores them.
     * @param {string} worldId
     * @param {string} key
     * @param {*} value
     */
    setFact: function (worldId, key, value) {
      var world = ensureWorld(worldId);
      world.facts[key] = value;
      return world.facts;
    },

    /**
     * @param {string} worldId
     * @param {string} key
     * @returns {*} the fact's value, or undefined if unset
     */
    getFact: function (worldId, key) {
      var world = worlds[worldId];
      return world ? world.facts[key] : undefined;
    },

    /**
     * @param {string} worldId
     * @returns {string[]} fact keys set for this world
     */
    listFacts: function (worldId) {
      var world = worlds[worldId];
      return world ? Object.keys(world.facts) : [];
    },

    /**
     * @param {string} worldId
     * @param {string} key
     */
    removeFact: function (worldId, key) {
      var world = worlds[worldId];
      if (world) delete world.facts[key];
    }
  };

  Likhi.Engines = Likhi.Engines || {};
  Likhi.Engines.World = WorldEngine;

  /* Seed the single default world/location/presence for the current
     single-character scope. Unchanged from Milestone 3 — this must
     stay exactly as it was. */
  WorldEngine.createWorld('default-world');
  WorldEngine.addLocation('default-world', 'default-location', { name: 'Default Location' });
  WorldEngine.setPresence('default-world', 'likhi', 'default-location');

  /* Milestone 5 — additional location and presence for the two new
     characters (see engines/character/maya.js, engines/character/nova.js),
     plus a sample global fact, proving multi-location/multi-character
     presence and the facts API. Purely additive; does not touch the
     existing default-location/likhi seed above. */
  WorldEngine.addLocation('default-world', 'cafe', { name: 'The Corner Cafe' });
  WorldEngine.setPresence('default-world', 'maya', 'cafe');
  WorldEngine.setPresence('default-world', 'nova', 'cafe');
  WorldEngine.setFact('default-world', 'weather', 'sunny');

})(window);

