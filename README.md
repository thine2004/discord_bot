# Emperor Discord Bot

Bot Discord đơn giản với tính năng xem game thịnh hành và kiểm tra thông tin người dùng.

## Setup

1.  **Install Dependencies**:

    ```bash
    npm install
    ```

2.  **Environment Variables**:
    Create a `.env` file in the root directory (if not exists) and add the following:

    ```env
    TOKEN="your_discord_bot_token"
    CLIENT_ID="your_discord_application_id"
    ```

    - **TOKEN**: Your Discord Bot Token.
    - **CLIENT_ID**: Your Discord Application ID.

3.  **Deploy Commands**:
    Run the following command to register the slash commands with Discord:

    ```bash
    node deploy-commands.js
    ```

4.  **Start the Bot**:
    ```bash
    node index.js
    ```

## Commands

### `/game`

Xem danh sách game thịnh hành từ Steam (dữ liệu thực tế).

#### Subcommands:

- **`/game trending`**: Xem top game đang thịnh hành trên Steam

  - Hiển thị số người chơi **hiện tại** (real-time)
  - Thể loại và App ID

- **`/game new`**: Xem game mới phát hành trên Steam

  - Dữ liệu từ Steam Featured API
  - Giá thực tế (có giảm giá nếu có)
  - Link trực tiếp đến Steam Store

- **`/game search ten:[tên game]`**: Tìm kiếm game trên Steam

  - Tìm theo tên game
  - Trả về danh sách kết quả với App ID

- **`/game info appid:[số]`**: Xem thông tin chi tiết game
  - Giá, số người chơi hiện tại
  - Thể loại, nhà phát triển
  - Ngày phát hành, điểm Metacritic

### `/userinfo`

Xem thông tin chi tiết tài khoản Discord.

#### Cách dùng:

- **`/userinfo`**: Xem thông tin của bạn
- **`/userinfo nguoidung:[@user]`**: Xem thông tin người khác

#### Thông tin hiển thị:

- 🆔 **User ID** và tên hiển thị
- 📊 **Trạng thái** (Online/Offline/DND/Idle)
- 📅 **Ngày tạo tài khoản** và tuổi tài khoản
- 📥 **Ngày tham gia server**
- 💎 **Nitro status** (phát hiện qua avatar động/banner)
- 🎮 **Hoạt động hiện tại** (game đang chơi, Spotify...)
- 🏅 **Huy hiệu Discord** (Staff, Partner, Bug Hunter, HypeSquad...)
- 🎭 **Vai trò** trong server
- 🔑 **Quyền hạn quan trọng** (Admin, Manage Server...)
- 💜 **Server Boost status** (nếu đang boost)
- ⏰ **Timeout status** (nếu bị timeout)
- 🖼️ **Banner** (nếu có)

## Examples

```
/game trending
/game new
/game search ten:Counter-Strike
/game info appid:730

/userinfo
/userinfo nguoidung:@Emperor
```

## Features

- ✅ Không cần API key hay đăng nhập
- ✅ Dữ liệu game **thực tế** từ Steam API
- ✅ Thông tin Discord **chi tiết và đầy đủ**
- ✅ Hiển thị đẹp mắt với Discord Embeds
- ✅ Hỗ trợ tiếng Việt
