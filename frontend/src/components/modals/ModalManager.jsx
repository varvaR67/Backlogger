// frontend/src/components/modals/ModalManager.jsx
import { AnimatePresence } from 'framer-motion';
import useUiStore from '../../store/useUiStore.js';
import AiModal from './AiModal.jsx';
import ItemDetailsModal from './ItemDetailsModal.jsx';
import ConfirmDeleteModal from './ConfirmDeleteModal.jsx';
import FilterModal from './FilterModal.jsx';
import SteamModal from './SteamModal.jsx';
import RouletteModal from './RouletteModal.jsx';
import Top100Modal from './Top100Modal.jsx';
import PlaylistModal from './PlaylistModal.jsx';

export default function ModalManager({ isCinemaView = false }) {
  const activeModal = useUiStore((s) => s.activeModal);

  return (
    <AnimatePresence>
      {activeModal === 'ai' && (
        <AiModal key="ai" isCinemaView={isCinemaView} />
      )}
      {activeModal === 'itemDetails' && (
        <ItemDetailsModal key="itemDetails" />
      )}
      {activeModal === 'deleteConfirm' && (
        <ConfirmDeleteModal key="deleteConfirm" />
      )}
      {activeModal === 'filter' && (
        <FilterModal key="filter" isCinemaView={isCinemaView} />
      )}
      {activeModal === 'steam' && <SteamModal key="steam" />}
      {activeModal === 'roulette' && (
        <RouletteModal key="roulette" isCinemaView={isCinemaView} />
      )}
      {activeModal === 'top100' && <Top100Modal key="top100" />}
      {activeModal === 'playlist' && <PlaylistModal key="playlist" />}
    </AnimatePresence>
  );
}