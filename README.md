# musescorePlugins
Repository for MuseScore 2.x, 3.x, and 4.x plugins developed at the Laboratorio di Informatica Musicale (LIM), Department of Computer Science, University of Milan.

## Requirements

The plugins available on this page have been developed for MuseScore version 2.0.1 or higher.

MuseScore is a free scorewriter for Windows, macOS, and Linux, supporting a wide variety of file formats and input methods. It is released as free and open-source software under the GNU General Public License.

MuseScore can be downloaded from <https://musescore.org>

## Repo content

`ExportToIEEE1599_MuseScore2_v1_1.qml` is a plugin that converts score symbols edited through MuseScore 2.x into IEEE 1599 format.

`ExportToIEEE1599_MuseScore3_v1.qml` is a plugin that converts score symbols edited through MuseScore 3.x into IEEE 1599 format.

`ExportToIEEE1599_MuseScore4_v1.qml` is a plugin that converts score symbols edited through MuseScore >4.3.2 into IEEE 1599 format. Currently there is no way to open a FolderDialog to choose the location of the exported file. FilePath must be manually entered in the appropriate TextField. E.g. "Users/testuser/Downloads" "C:/Folder1/Folder2"

`ExportToIEEE1599_MuseScore4_v1_1.qml` is the updated MuseScore 4 exporter. See the file-access requirements below when using MuseScore 4.7.8.

`README.md` is this file.

## Exporting with MuseScore 4.7.8

MuseScore 4.7.8 restricts plugin file writes to its user data directory, temporary directory, and the directories configured under **Settings > Folders** (Scores, Plugins, Templates, Styles, and SoundFonts). An arbitrary score's directory is not automatically allowed. The destination folder must already exist and be writable.

The v1_1 exporter defaults to its own installation folder on 4.7.8, so install it in the configured **Plugins** folder. On versions exposing `FileIO.userProjectsPath()`, it defaults to the configured **Scores** folder instead. **Default** restores this automatically selected path.

To export elsewhere, copy an allowed folder's exact path from **Settings > Folders** into **File path**, without surrounding quotes, and enter a file name such as `Score.xml`. Do not assume the path is under your home directory: Windows may redirect Documents to OneDrive. For example, `C:/Users/yourname/Documents/MuseScore4/Scores` and `C:/Users/yourname/OneDrive/Documents/MuseScore4/Scores` are different locations. A successful export replaces an existing file of the same name.

The exporter displays a save error rather than reporting success when `FileIO.write()` returns `false`. A `File write blocked` log entry means the destination is outside MuseScore's allowed locations; use a configured folder rather than trying to bypass the restriction.

Upstream references: [4.7.8 file-access implementation](https://github.com/musescore/MuseScore/blob/v4.7.8/src/engraving/api/v1/util.cpp), [configured-path API added after this implementation](https://github.com/musescore/MuseScore/pull/32093).

### Regression tests

Run `node --test tests/export-file-io.test.cjs` with Node.js 18 or newer. These tests exercise the plugin's JavaScript functions with mocked MuseScore objects; they do not replace an export check inside MuseScore.

## How to install plugins

Download the version of the plugin for your specific MueScore version.

Open MuseScore Studio.

Identify your Plugins folder via Settings > Folders > Plugins.

Copy the file to the Plugins folder

Open MuseScore Studio and activate the plugin on the Home page under the tab Plugins.

Once activated, the plugin will appear in the Plugins menu.

For more information follow the instructions at <https://musescore.org/en/handbook-advanced-topics/plugins>.

## License

EXPORT TO IEEE 1599 PLUGIN
Luca A. Ludovico - luca.ludovico@unimi.it

This program lets the user export IEEE 1599 files from MuseScore
Copyright (C) 2017, Laboratorio di Informatica Musicale

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU General Public License as published by
the Free Software Foundation, either version 3 of the License, or
(at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
GNU General Public License for more details.

You should have received a copy of the GNU General Public License
along with this program.  If not, see <http://www.gnu.org/licenses/>
