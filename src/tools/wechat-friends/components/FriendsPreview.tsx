import { Fragment, type Ref } from 'react';

import PhoneFrame from '@/shared/components/PhoneFrame';

import { GROUP_LETTERS, getFriendGroup, groupFriends } from '../pinyin';
import type { FriendsConfig } from '../types';
import {
  TOP_CONTACT_ENTRIES,
  ContactEntryIcon,
  ContactsFilledTabIcon,
  DiscoverTabIcon,
  IndexArrowIcon,
  IndexStarIcon,
  MeTabIcon,
  WechatOutlineTabIcon,
} from './ContactIcons';

import '../styles.css';

interface FriendsPreviewProps {
  config: FriendsConfig;
  ref?: Ref<HTMLDivElement>;
}

function formatUnread(count: number): string {
  return count > 99 ? '99+' : String(count);
}

export default function FriendsPreview({ config, ref }: FriendsPreviewProps) {
  const total = config.friends.length;
  const unread = Math.max(0, Math.round(config.wechatUnread));
  const unreadLabel = formatUnread(unread);
  const groups = groupFriends(config.friends);

  return (
    <PhoneFrame ref={ref} status={config.status}>
      <div className="wfr-page">
        <div className="wfr-nav">
          <h1 className="wfr-nav-title">通讯录</h1>
          <div className="wfr-nav-actions" aria-hidden="true">
            <span className="wfr-nav-icon">
              <SearchIcon />
            </span>
            <span className="wfr-nav-icon is-add">
              <PlusCircleIcon />
            </span>
          </div>
        </div>

        <div className="wfr-body">
          <div className="wfr-list" data-export-scroll>
            <div className="wfr-list-inner" data-export-inner>
              {TOP_CONTACT_ENTRIES.map((entry) => (
                <div className="wfr-row is-entry" key={entry.id} data-entry={entry.id}>
                  <div className="wfr-avatar">
                    <ContactEntryIcon id={entry.id} />
                  </div>
                  <div className="wfr-row-main">
                    <div className="wfr-row-name">{entry.label}</div>
                  </div>
                </div>
              ))}

              <div className="wfr-section-band is-label" data-section="enterprise">
                我的企业及企业联系人
              </div>
              <div className="wfr-row is-entry" data-entry="enterprise-contact">
                <div className="wfr-avatar">
                  <ContactEntryIcon id="enterprise-contact" />
                </div>
                <div className="wfr-row-main">
                  <div className="wfr-row-name">企业微信联系人</div>
                </div>
              </div>

              {groups.map((group) => (
                <Fragment key={group.letter}>
                  <div className="wfr-section-band is-letter" data-section={group.letter}>
                    {group.letter}
                  </div>
                  {group.friends.map((friend) => (
                    <div
                      className="wfr-row is-friend"
                      key={friend.id}
                      data-friend={friend.name}
                      data-group={getFriendGroup(friend.name)}
                    >
                      <div className="wfr-avatar">
                        <img src={friend.avatar} alt="" draggable={false} />
                      </div>
                      <div className="wfr-row-main">
                        <div className="wfr-row-name">{friend.name}</div>
                        {friend.subtitle ? (
                          <div className="wfr-row-sub">{friend.subtitle}</div>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </Fragment>
              ))}

              <div className="wfr-footer">{total}个朋友</div>
            </div>
          </div>

          <div className="wfr-index" aria-hidden="true">
            <span className="wfr-index-item is-icon">
              <IndexArrowIcon />
            </span>
            <span className="wfr-index-item is-icon">
              <IndexStarIcon />
            </span>
            {GROUP_LETTERS.map((letter) => (
              <span className="wfr-index-item" key={letter}>
                {letter}
              </span>
            ))}
          </div>
        </div>

        <div className="wfr-tabbar">
          <div className="wfr-tab">
            <span className="wfr-tab-icon">
              <WechatOutlineTabIcon />
              {unread > 0 && <span className="wfr-tab-badge">{unreadLabel}</span>}
            </span>
            <span className="wfr-tab-label">微信</span>
          </div>
          <div className="wfr-tab is-active">
            <span className="wfr-tab-icon">
              <ContactsFilledTabIcon />
            </span>
            <span className="wfr-tab-label">通讯录</span>
          </div>
          <div className="wfr-tab">
            <span className="wfr-tab-icon">
              <DiscoverTabIcon />
            </span>
            <span className="wfr-tab-label">发现</span>
          </div>
          <div className="wfr-tab">
            <span className="wfr-tab-icon">
              <MeTabIcon />
            </span>
            <span className="wfr-tab-label">我</span>
          </div>
        </div>
      </div>
    </PhoneFrame>
  );
}

function SearchIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="19"
      height="19"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="10.6" cy="10.6" r="6.9" />
      <path d="M15.8 15.8 20.8 20.8" />
    </svg>
  );
}

function PlusCircleIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="21"
      height="21"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9.8" />
      <path d="M12 7.2v9.6M7.2 12h9.6" />
    </svg>
  );
}
