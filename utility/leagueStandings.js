/**
 * Creates a football league standings command handler.
 * @param {string} leagueCode - The API league code (e.g. 'PL', 'PD', 'BL1', 'FL1', 'SA').
 * @param {string} leagueName - Human-readable league name (e.g. 'EPL', 'LALIGA').
 * @returns {Function} An async command handler.
 */
function createLeagueStandings(leagueCode, leagueName) {
  return async (context) => {
    const { m, fetchJson } = context;

    try {
      const data = await fetchJson(`https://api.dreaded.site/api/standings/${leagueCode}`);
      const standings = data.data;
      const message = `DML-MD ${leagueName} TABLE STANDINGS\n\n${standings}`;
      await m.reply(message);
    } catch (error) {
      m.reply(`Something went wrong. Unable to fetch ${leagueName} standings.`);
    }
  };
}

module.exports = { createLeagueStandings };
